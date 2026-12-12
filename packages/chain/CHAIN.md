# Chain - Full Pipeline

POST /job input "hello" -> FILTER PASS -> GATE ALLOW -> CORE DONE -> AUDIT LOGGED
POST /job input "<script>" -> FILTER BLOCK, stop, no core, no audit
