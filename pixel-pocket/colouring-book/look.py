"""python3 look.py out.png size name[:yaw] ...   a sheet of line drawings to check"""
import sys, numpy as np, cv2, lines
out, size, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; J = []
for q in names:
    n, *y = q.split(':'); J.append({'n': n, 'yaw': float(y[0]) if y and y[0] else None, 'pitch': float(y[1]) if len(y) > 1 else .3, 'k': float(y[2]) if len(y) > 2 else 5})
lines.make(J); cells = []; import os; J = [j for j in J if os.path.exists(lines.key(j) + '.json') or print('missing', j['n'])]
for j in J:
    g, m, _ = lines.lines(j); ys, xs = np.where(m > .1); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; f = min(size / g.shape[0], size / g.shape[1]) * .95; g = cv2.resize(g, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); c = np.full((size + 20, size), 255, np.float32); y = size - g.shape[0]; x = (size - g.shape[1]) // 2; c[y:y + g.shape[0], x:x + g.shape[1]] = g; c = c.astype(np.uint8).copy(); cv2.putText(c, j['n'], (4, size + 14), 0, .45, 0, 1); cells.append(c)
per = max(1, 1800 // size); rows = []
while len(cells) % per: cells.append(np.full((size + 20, size), 255, np.uint8))
cv2.imwrite(out, np.vstack([np.hstack(cells[i:i + per]) for i in range(0, len(cells), per)]))
