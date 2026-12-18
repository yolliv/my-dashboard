#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# <xbar.title>my-dashboard</xbar.title>
# <xbar.version>1.1</xbar.version>
# <xbar.desc>Sesja nauki (licznik, wstrzymanie) albo najbliższy blok planu; start / pauza / koniec sesji z menu — dane z my-dashboard (Supabase)</xbar.desc>
# <xbar.dependencies>python3</xbar.dependencies>
# <swiftbar.hideAbout>true</swiftbar.hideAbout>
# <swiftbar.hideRunInTerminal>true</swiftbar.hideRunInTerminal>
#
# Wtyczka do SwiftBar (lub xbar). Odświeża się co 30 s (liczba w nazwie pliku). Tylko biblioteka standardowa Pythona.
# Konfiguracja: patrz README.md w tym folderze (plik ~/.studyos-menubar.json + hasło w Pęku kluczy).
import json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

CONF_PATH = os.environ.get('STUDYOS_CONFIG') or os.path.expanduser('~/.studyos-menubar.json')
CACHE_DIR = os.environ.get('STUDYOS_CACHE') or os.path.expanduser('~/Library/Caches/studyos-menubar')
KEYCHAIN_SERVICE = 'studyos-menubar'
NAME = {'bio': 'Biologia', 'mat': 'Matematyka', 'pol': 'Język polski', 'ang': 'Język angielski', 'che': 'Chemia',
        'fiz': 'Fizyka', 'his': 'Hiszpański', 'lek': 'Lektury'}
KIND = {'study': 'nauka', 'tutor': 'korepetycje', 'read': 'lektura'}
SCHEDULE_TTL = 60  # plan i serie pobieramy najwyżej raz na minutę; trwający licznik i dzisiejsze sesje przy każdym odświeżeniu


class Err(Exception):
    pass


class NetErr(Exception):
    pass


def now():
    v = os.environ.get('STUDYOS_NOW')  # tylko do testów
    return datetime.fromisoformat(v) if v else datetime.now()


def fmt(m):
    m = int(round(m))
    if m < 60:
        return '%d min' % m
    h, r = divmod(m, 60)
    return '%d h' % h if not r else '%d h %d min' % (h, r)


def run_ms(run, now_ms):
    """Czas aktywnej pracy w ms: od startu, bez wstrzymań (pz = suma pauz, ps = początek trwającej pauzy) — jak runMs() w aplikacji."""
    paused = (run.get('pz') or 0) + ((now_ms - run['ps']) if run.get('ps') else 0)
    return max(0, now_ms - run['t0'] - paused)


def hm(m):
    return '%02d:%02d' % ((m // 60) % 24, m % 60)


def t2m(s):
    h, m = s.split(':')[:2]
    return int(h) * 60 + int(m)


def short(s, n=24):
    return s if len(s) <= n else s[:n - 1] + '…'


# ---------- sieć ----------
def http(method, url, headers=None, body=None, timeout=8):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers=dict(headers or {}))
    if data is not None:
        req.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            j = json.loads(raw)
        except Exception:
            j = {'message': raw.decode('utf8', 'replace')[:200]}
        return e.code, j
    except (urllib.error.URLError, OSError, TimeoutError) as e:
        raise NetErr(str(e))


def load_conf():
    try:
        with open(CONF_PATH, encoding='utf8') as f:
            c = json.load(f)
    except FileNotFoundError:
        raise Err('Brak pliku konfiguracji ' + CONF_PATH)
    except ValueError:
        raise Err('Plik konfiguracji nie jest poprawnym JSON-em')
    for k in ('url', 'key', 'email'):
        if not c.get(k) or 'TWOJ' in str(c.get(k)):
            raise Err('W pliku konfiguracji uzupełnij pole „%s”' % k)
    c['url'] = c['url'].rstrip('/')
    return c


def password(conf):
    p = os.environ.get('STUDYOS_PASSWORD')
    if p:
        return p
    try:
        r = subprocess.run(['security', 'find-generic-password', '-a', conf['email'], '-s', KEYCHAIN_SERVICE, '-w'],
                           capture_output=True, text=True, timeout=10)
    except (OSError, subprocess.SubprocessError):
        raise Err('Nie można odczytać hasła z Pęku kluczy')
    if r.returncode != 0 or not r.stdout.strip():
        raise Err('Brak hasła w Pęku kluczy (patrz README, krok 4)')
    return r.stdout.strip()


def _tok_path():
    return os.path.join(CACHE_DIR, 'token.json')


def _save_tok(j):
    os.makedirs(CACHE_DIR, exist_ok=True)
    tok = {'access_token': j['access_token'], 'refresh_token': j.get('refresh_token'),
           'expires_at': j.get('expires_at') or time.time() + j.get('expires_in', 3600)}
    path = _tok_path()
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(tok, f)
    os.chmod(path, 0o600)
    return tok


def get_token(conf, force=False):
    tok = None
    try:
        with open(_tok_path(), encoding='utf8') as f:
            tok = json.load(f)
    except (OSError, ValueError):
        pass
    if tok and not force and tok.get('expires_at', 0) - 60 > time.time():
        return tok['access_token']
    hdr = {'apikey': conf['key']}
    if tok and tok.get('refresh_token'):
        st, j = http('POST', conf['url'] + '/auth/v1/token?grant_type=refresh_token', hdr, {'refresh_token': tok['refresh_token']})
        if st == 200 and j.get('access_token'):
            return _save_tok(j)['access_token']
    st, j = http('POST', conf['url'] + '/auth/v1/token?grant_type=password', hdr, {'email': conf['email'], 'password': password(conf)})
    if st != 200 or not j.get('access_token'):
        msg = (j or {}).get('error_description') or (j or {}).get('msg') or (j or {}).get('message') or 'HTTP %s' % st
        raise Err('Logowanie nie powiodło się: %s' % msg)
    return _save_tok(j)['access_token']


def rest(conf, path):
    for attempt in (0, 1):
        tok = get_token(conf, force=bool(attempt))
        st, j = http('GET', conf['url'] + '/rest/v1/' + path, {'apikey': conf['key'], 'Authorization': 'Bearer ' + tok})
        if st == 401 and attempt == 0:
            continue
        if st != 200:
            msg = (j or {}).get('message') if isinstance(j, dict) else None
            if st == 404 or (msg and 'schema cache' in msg):
                raise Err('Brak tabel w Supabase — uruchom supabase/schema.sql')
            raise Err('Błąd odczytu danych (%s) %s' % (st, msg or ''))
        return j


# ---------- plan: ta sama logika co evs() w aplikacji ----------
def events_for(ds, blocks, series):
    d = datetime.strptime(ds, '%Y-%m-%d')
    dow = d.weekday()  # poniedziałek = 0, jak w aplikacji
    overridden = {b['sid'] + '@' + b['od'] for b in blocks if b.get('sid') and b.get('od')}
    out = []
    for b in blocks:
        if b.get('d') == ds:
            out.append({'key': b['id'], 'kind': b.get('kind') or 'study', 'subj': b.get('subj') or '', 'top': b.get('top') or '',
                        'n': b.get('n') or '', 't': b['t'], 'm': b['m']})
    for s in series:
        if s.get('on') is False:
            continue
        if dow not in s['dows'] or ds < s['from'] or (s.get('to') and ds > s['to']) or ds in (s.get('skip') or []):
            continue
        key = s['id'] + '@' + ds
        if key in overridden:
            continue
        out.append({'key': key, 'kind': s['kind'], 'subj': s.get('subj') or '', 'top': s.get('top') or '',
                    'n': s.get('n') or '', 't': s['t'], 'm': s['m']})
    out.sort(key=lambda e: (e['t'], e['key']))
    return out


def day_stats(events, sessions):
    pool, done_by = {}, {}
    keys = {e['key'] for e in events}
    for s in sessions:
        if s.get('bk') in keys:
            done_by[s['bk']] = done_by.get(s['bk'], 0) + s['m']
        else:
            pool[s['subj']] = pool.get(s['subj'], 0) + s['m']
    left = 0
    for e in events:
        if e['kind'] == 'tutor':
            continue
        need = max(0, e['m'] - done_by.get(e['key'], 0))
        use = min(need, pool.get(e['subj'], 0))
        pool[e['subj']] = pool.get(e['subj'], 0) - use
        left += need - use
    return {'done': sum(s['m'] for s in sessions), 'left': left, 'by': done_by,
            'tutor': sum(e['m'] for e in events if e['kind'] == 'tutor')}


# ---------- pobieranie danych ----------
def q(path, **params):
    return path + '?' + '&'.join('%s=%s' % (k, urllib.parse.quote(v, safe=',:()._')) for k, v in params.items())


def fetch_sessions(conf, ds):
    rows = rest(conf, 'study_sessions?select=data&deleted=eq.false&' + urllib.parse.quote('data->>s', safe='') + '=gte.' + ds + '&limit=1000')
    nxt = (datetime.strptime(ds, '%Y-%m-%d') + timedelta(days=1)).strftime('%Y-%m-%d')
    return [r['data'] for r in rows if ds <= (r['data'].get('s') or '')[:10] < nxt]


def fetch_run(conf):
    rows = rest(conf, 'study_settings?select=data&deleted=eq.false&id=eq.' + urllib.parse.quote('x:run', safe=''))
    return (rows[0]['data'].get('v') if rows else None) or None


def fetch_schedule(conf, ds):
    blocks = [r['data'] for r in rest(conf, 'study_plan_blocks?select=data&deleted=eq.false&limit=5000')]
    series = [r['data'] for r in rest(conf, 'study_series?select=data&deleted=eq.false&limit=1000')]
    tops = sorted({e['top'] for e in events_for(ds, blocks, series) if e['top'] and not e['top'].startswith(('lk', 'lc'))})
    topics = {}
    if tops:
        try:
            rows = rest(conf, 'study_topics?select=' + urllib.parse.quote('id,n:data->>n', safe=',:') + '&id=in.(' + ','.join(urllib.parse.quote(t, safe='') for t in tops) + ')')
            topics = {r['id']: r['n'] for r in rows}
        except (Err, NetErr):
            pass
    return {'day': ds, 'ts': time.time(), 'blocks': blocks, 'series': series, 'topics': topics}


def load_schedule(conf, ds, allow_stale=False):
    path = os.path.join(CACHE_DIR, 'schedule.json')
    c = None
    try:
        with open(path, encoding='utf8') as f:
            c = json.load(f)
    except (OSError, ValueError):
        pass
    if c and c.get('day') == ds and (allow_stale or time.time() - c.get('ts', 0) < SCHEDULE_TTL):
        return c
    if allow_stale:
        return c if c and c.get('day') == ds else None
    c = fetch_schedule(conf, ds)
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(path, 'w', encoding='utf8') as f:
        json.dump(c, f)
    return c



# ---------- akcje z menu: start / pauza / wznowienie / koniec sesji ----------
def act(*a):
    """Parametry linii SwiftBar: uruchamia ten sam plik z argumentami i odświeża pasek."""
    s = 'bash="%s"' % os.path.abspath(sys.argv[0])
    for i, x in enumerate(a, 1):
        s += ' param%d="%s"' % (i, x)
    return s + ' terminal=false refresh=true'


def notify(msg):
    try:
        subprocess.run(['osascript', '-e', 'display notification %s with title "my-dashboard"' % json.dumps(msg, ensure_ascii=False)], timeout=5)
    except (OSError, subprocess.SubprocessError):
        pass


def user_id(conf):
    import base64
    t = get_token(conf).split('.')[1]
    t += '=' * (-len(t) % 4)
    return json.loads(base64.urlsafe_b64decode(t))['sub']


def upsert(conf, table, rid, data):
    """Zapis rekordu tak samo jak aplikacja (user_id + id, najnowszy updated_at wygrywa); RLS pilnuje, że to Twoje dane."""
    uid = user_id(conf)
    body = [{'user_id': uid, 'id': rid, 'data': data, 'deleted': False,
             'updated_at': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'}]
    st, j = http('POST', conf['url'] + '/rest/v1/%s?on_conflict=user_id,id' % table,
                 {'apikey': conf['key'], 'Authorization': 'Bearer ' + get_token(conf), 'Prefer': 'resolution=merge-duplicates,return=minimal'}, body)
    if st not in (200, 201, 204):
        raise Err('Zapis nie powiódł się (%s) %s' % (st, (j or {}).get('message', '') if isinstance(j, dict) else ''))


def set_run(conf, run):
    upsert(conf, 'study_settings', 'x:run', {'v': run})


def do_action(conf, a):
    ms = int(now().timestamp() * 1000)
    run = fetch_run(conf)
    cmd = a[0]
    if cmd in ('pause', 'resume'):
        if not run:
            notify('Nie trwa żadna sesja')
            return
        if cmd == 'pause' and not run.get('ps'):
            run['ps'] = ms
        elif cmd == 'resume' and run.get('ps'):
            run['pz'] = (run.get('pz') or 0) + ms - run['ps']
            run['ps'] = None
        set_run(conf, run)
    elif cmd in ('start', 'quick'):
        if run:
            notify('Najpierw zakończ trwającą sesję')
            return
        if cmd == 'start':
            sched = load_schedule(conf, now().strftime('%Y-%m-%d'))
            e = next((x for x in events_for(now().strftime('%Y-%m-%d'), sched['blocks'], sched['series']) if x['key'] == a[1]), None)
            if not e:
                notify('Nie znaleziono tego bloku')
                return
            new = {'key': e['key'], 'subj': e['subj'], 'top': e['top'], 'kind': e['kind'], 't0': ms}
        else:
            sj = a[1]
            rows = rest(conf, 'study_settings?select=data&deleted=eq.false&id=eq.' + urllib.parse.quote('cur:' + sj, safe=''))
            cur = ((rows[0]['data'].get('v') or {}).get('t') if rows else '') or ''
            new = {'key': None, 'subj': sj, 'top': cur, 'kind': 'read' if sj == 'lek' else 'study', 't0': ms}
        set_run(conf, new)
    elif cmd == 'stop':
        if not run:
            notify('Nie trwa żadna sesja')
            return
        m = max(1, int(round(run_ms(run, ms) / 60000.0)))
        t0 = datetime.fromtimestamp(run['t0'] / 1000)
        s = {'id': 'r%d' % ms, 'src': 'timer', 'n': '', 's': t0.strftime('%Y-%m-%dT%H:%M'), 'm': m, 'subj': run.get('subj'),
             'k': 'read' if run.get('kind') == 'read' else 'study', 't': NAME.get(run.get('subj'), run.get('subj'))}
        if run.get('top'):
            s['top'] = run['top']
        if run.get('key'):
            s['bk'] = run['key']
        upsert(conf, 'study_sessions', s['id'], s)
        set_run(conf, None)
        notify('Sesja zapisana: %s, %s' % (s['t'], fmt(m)))


# ---------- widok ----------
def title_of(e, topics, run=False):
    if e['kind'] == 'read':
        return 'Lektura'
    return NAME.get(e['subj'], e['subj'] or '?')


def topic_of(e, topics):
    t = topics.get(e['top'], '') if e['top'] else ''
    return t or ('Lektura' if e['kind'] == 'read' and e['top'] else '')


def build(conf, nw, sched, sessions, run, offline=False):
    ds = nw.strftime('%Y-%m-%d')
    nowm = nw.hour * 60 + nw.minute
    topics = sched['topics']
    events = events_for(ds, sched['blocks'], sched['series'])
    st = day_stats(events, sessions) if sessions is not None else None
    soon = int(conf.get('soon_minutes', 45))
    suffix = ' ⚠' if offline else ''
    head = []
    if run:
        mins = int(run_ms(run, nw.timestamp() * 1000) // 60000)
        name = 'Lektura' if run.get('kind') == 'read' else NAME.get(run.get('subj'), run.get('subj') or 'Sesja')
        head.append('%s %s %d min%s' % ('⏸' if run.get('ps') else '▶', short(name), mins, suffix))
    else:
        done_by = st['by'] if st else {}
        todo = [e for e in events if not done_by.get(e['key']) and t2m(e['t']) + e['m'] > nowm]
        if todo:
            e = todo[0]
            start = t2m(e['t'])
            delta = start - nowm
            icon = '🎓' if e['kind'] == 'tutor' else '⏱'
            nm = short(title_of(e, topics))
            if delta <= 0:
                late = -delta
                head.append('%s %s · teraz%s' % (icon, nm, ' (od %d min)' % late if late >= 3 else '') + suffix)
            elif delta <= soon:
                head.append('%s %s za %s%s' % (icon, nm, fmt(delta), suffix))
            else:
                head.append('📚 %s %s%s' % (e['t'], nm, suffix))
        else:
            head.append(('✓ plan na dziś zrobiony' if events else '📚 brak planu na dziś') + suffix)
    lines = head + ['---']
    if offline:
        lines.append('Brak połączenia — dane z pamięci podręcznej (licznik może być nieaktualny) | color=#d9822b')
    if run:
        t0 = datetime.fromtimestamp(run['t0'] / 1000)
        name = 'Lektura' if run.get('kind') == 'read' else NAME.get(run.get('subj'), run.get('subj') or 'Sesja')
        tn = topics.get(run.get('top') or '', '')
        paused = bool(run.get('ps'))
        mins = int(run_ms(run, nw.timestamp() * 1000) // 60000)
        lines.append('%s: %s%s' % ('Sesja wstrzymana' if paused else 'Trwa sesja', name, ' — ' + tn if tn else ''))
        lines.append('Start %s · czas nauki %s%s' % (t0.strftime('%H:%M'), fmt(mins), ' (pauzy nie wliczone)' if (run.get('pz') or paused) else ''))
        if not offline:
            lines.append('▶ Wznów sesję | %s' % act('resume') if paused else '⏸ Wstrzymaj sesję | %s' % act('pause'))
            lines.append('■ Zakończ i zapisz (%s) | %s' % (fmt(max(1, mins)), act('stop')))
        lines.append('---')
    elif not offline:
        free = [e for e in events if e['kind'] != 'tutor' and not (st and st['by'].get(e['key'])) and t2m(e['t']) + e['m'] > nowm]
        if free:
            e = free[0]
            lines.append('▶ Rozpocznij: %s (%s) | %s' % (title_of(e, topics), e['t'], act('start', e['key'])))
        lines.append('Rozpocznij sesję…')
        for e in free[1:6]:
            lines.append('--Blok %s %s | %s' % (e['t'], title_of(e, topics), act('start', e['key'])))
        for k in ('bio', 'mat', 'pol', 'ang', 'che', 'fiz', 'his', 'lek'):
            lines.append('--%s (bez bloku) | %s' % (NAME[k], act('quick', k)))
        lines.append('---')
    if st is not None:
        lines.append('Dziś: zrobione %s · zostało %s%s' % (fmt(st['done']), fmt(st['left']) if st['left'] else '0 min ✓',
                                                           ' · korepetycje %s' % fmt(st['tutor']) if st['tutor'] else ''))
    if events:
        lines.append('Plan na dziś:')
        for e in events:
            s0 = t2m(e['t'])
            dn = (st['by'].get(e['key'], 0) if st else 0)
            running = bool(run and run.get('key') == e['key'])
            mark = '▶' if running else ('✓' if dn else ('🎓' if e['kind'] == 'tutor' else '○'))
            label = title_of(e, topics) + (' — ' + topic_of(e, topics) if topic_of(e, topics) else '') + (' (' + e['n'] + ')' if e['n'] and not e['top'] else '')
            extra = ' · zrobione %s' % fmt(dn) if dn else (' · korepetycje' if e['kind'] == 'tutor' else '')
            lines.append('%s %s–%s  %s%s | font=Menlo size=12 trim=false' % (mark, e['t'], hm(s0 + e['m']), label, extra))
    else:
        lines.append('Nic nie zaplanowano na dziś')
    lines.append('---')
    site = (conf.get('site') or 'https://yolliv.github.io/my-dashboard/').replace('/study-os', '/my-dashboard')  # repo zmieniło nazwę
    lines.append('Otwórz my-dashboard | href=%s' % site)
    lines.append('Odśwież teraz | refresh=true')
    return lines


def main():
    try:
        conf = load_conf()
    except Err as e:
        print('⚙︎ my-dashboard')
        print('---')
        print('%s | color=#d9822b' % e)
        print('Instrukcja: README.md w folderze menubar')
        return
    if len(sys.argv) > 1:  # wywołanie z menu: akcja na sesji
        try:
            do_action(conf, sys.argv[1:])
        except (Err, NetErr) as e:
            notify('Nie udało się: %s' % e)
        return
    nw = now()
    ds = nw.strftime('%Y-%m-%d')
    try:
        sched = load_schedule(conf, ds)
        run = fetch_run(conf)
        sessions = fetch_sessions(conf, ds)
        out = build(conf, nw, sched, sessions, run)
    except NetErr:
        sched = load_schedule(conf, ds, allow_stale=True)
        if not sched:
            print('📚 offline')
            print('---')
            print('Brak połączenia z internetem | color=#d9822b')
            print('Odśwież teraz | refresh=true')
            return
        out = build(conf, nw, sched, None, None, offline=True)
    except Err as e:
        print('⚠︎ my-dashboard')
        print('---')
        print('%s | color=#d9822b' % e)
        print('Odśwież teraz | refresh=true')
        return
    print('\n'.join(out))


if __name__ == '__main__':
    main()
