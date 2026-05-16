# Sign Language Videos

Place your `.mp4` sign language video files in this directory.

## Naming Convention

Each file should be named after the **word or letter** it represents:

```
Hello.mp4
Thank.mp4
You.mp4
A.mp4
B.mp4
C.mp4
...
```

## How it works

- The app tries to play `/signs/<Word>.mp4` for each word in the processed sequence.
- If a video for a full word doesn't exist, the word is **spelled letter-by-letter** (e.g., `H.mp4`, `e.mp4`, `l.mp4`…).
- Videos that are missing are silently skipped.

## Recommended source

You can use the same `.mp4` sign language videos from the original Django project's `static/` folder. Just copy them here.
