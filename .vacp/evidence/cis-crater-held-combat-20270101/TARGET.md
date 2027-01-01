# Held target and interrupted Heart volley

Actual Chromium Poker-man Crater capture of bot, player within 160 units. Base pointedEnemy returned held target; bowPointedEnemy matched held sprite at 25 probe points; fresh Poker Spade leap selected held target; pre-existing leap to now-held target moved player 64.44 units. Fixed all: no held aim, no pixel matches, no new leap; active leap cancels with 0 movement. Bot skill steering likewise rejects held tracked unit. No persistent mark rule altered.

Actual Heart E cast (not CC-immune), first card fired before capture. Native 18-click release. Baseline and separate targeting-only candidate both retain volley at grab and fire two overdue cards on next Poker tick. This specifically proves stale active volley; recommend clear pokerHeartVolley and pokerLeap with activeMove/pendingSkill at actual boss grab. Preserves already-fired card and existing cooldown. Test integrated with `--expect-stale-fix`, where candidate should retain zero late cards and grab clears volley. No claim of integrated stale fix from independent targeting-only candidate.

A/B actual game startup JS errors 0, exact output TARGET.jsonl. No art/audio/stat changes.
