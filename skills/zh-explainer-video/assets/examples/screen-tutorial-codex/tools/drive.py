import os, pty, sys, time, re, select, json, fcntl, termios, struct, tty
# usage: drive.py plan.json -- cmd args...
plan = json.load(open(sys.argv[1])); cmd = sys.argv[sys.argv.index('--')+1:]
rows, cols = struct.unpack('hh', fcntl.ioctl(1, termios.TIOCGWINSZ, b'    '))
pid, fd = pty.fork()
if pid == 0:
    os.execvp(cmd[0], cmd)
fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', rows, cols, 0, 0))
buf = ''; strip = re.compile(r'\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07]*\x07|\x1b.')
def pump(t):
    global buf
    end = time.time() + t
    while time.time() < end:
        r, _, _ = select.select([fd], [], [], 0.05)
        if r:
            try: d = os.read(fd, 65536)
            except OSError: return False
            if not d: return False
            os.write(1, d); buf = (buf + strip.sub('', d.decode('utf-8', 'ignore')))[-20000:]
    return True
for step in plan:
    k = step[0]
    if k == 'sleep': pump(step[1])
    elif k == 'wait':
        end = time.time() + step[2]
        while time.time() < end and step[1] not in buf: pump(0.2)
        buf = ''
    elif k == 'ifkey':
        end = time.time() + step[2]
        while time.time() < end and step[1] not in buf: pump(0.2)
        if step[1] in buf:
            os.write(fd, step[3].encode().decode('unicode_escape').encode()); pump(0.5)
        buf = ''
    elif k == 'send':
        for ch in step[1]:
            os.write(fd, ch.encode()); pump(step[2] if len(step) > 2 else 0.06)
    elif k == 'key':
        os.write(fd, step[1].encode().decode('unicode_escape').encode()); pump(0.3)
pump(1)
try: os.kill(pid, 9)
except Exception: pass
