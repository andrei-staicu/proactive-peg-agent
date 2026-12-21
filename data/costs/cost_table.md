| Arm | Runs | Requests / run | Prompt tokens / run (cached) | Output tokens / run | Tokens / step | USD / run | USD / detection | Wall min / run |
|---|---|---|---|---|---|---|---|---|
| qwen3.5:9b | 48 | 143.7 | 1306k (80%) | 51k | 54k | 0 | 0 | 27.9 |
| Haiku 5.5 | 48 | 59.7 | 377k (53%) | 40k | 17k | 0.045 | 0.02 | 3.5 |
| Haiku, no whitney_check | 48 | 39.4 | 213k (34%) | 28k | 10k | 0.032 | 0.013 | 2.6 |
| Muse, all tools | 8 | 80 | 427k (45%) | 46k | 19k | 0.516 | 0.318 | 11 |
| Muse, no whitney_check | 8 | 72.6 | 406k (38%) | 30k | 17k | 0.465 | 0.219 | 9.5 |
| Haiku, no whitney_check + friction_check | 16 | 45.2 | 310k (38%) | 30k | 14k | 0.04 | 0.015 | 5.6 |
