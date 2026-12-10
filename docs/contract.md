# Skin + Filter Contract - Package 1
Public names: job, run, task, status. Never: factory, core, blueprint, brain, vault.
Public request: { job: "test", input: "hello" }
Public response: { ok: true, job: "test", status: "queued" }
Public error: { ok: false, error: "not-allowed" } - same shape every time, no stack, no version, no worker name.
Filter rules:
- Drop if: script tag, secret pattern, instruction to rewrite system, body > 10KB, no job field.
- Pass if: job field present, input < 10KB, clean.
- Sign: Filter signs clean job with internal job token. Shell drops unsigned.
- Log only: time, size, type, pass/fail. Never log full input, never log secret.
- Rate: 1 identity, 10 per minute. Excess = blocked.
