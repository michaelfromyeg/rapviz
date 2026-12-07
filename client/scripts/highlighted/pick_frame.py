"""Prints which of the given frames has the most highlight area: the whole verse, before the video fades out."""
import sys, numpy as np
from PIL import Image
best = None
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert("RGB")).astype(int)[95:]
    area = int(((a.max(2) - a.min(2)) > 40).sum())
    if best is None or area > best[0]:
        best = (area, f)
print(best[1])
