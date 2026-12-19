# SG SYSTEMD UNITS - Actual Systemd Code - Copy Paste - Open Source - [ROOT]
Owner: SG, SG TECHNOLOGY, HQ Harare, Global
Rule: Borrowed Linux Systemd Pattern -> SG Own Systemd Units. Zero Hardware, Liquid Edge, Singularity Driven. No Secrets In File. No Keys In File. Clean, Quiet, Top Enterprise Polish.
Tag: [ROOT]
Phase: Systemd Units Ready - Run On Any Linux Edge / VPS Phase 2 - Truth 0=0.

SG SYSTEMD - 9 UNITS - ORDER = NO COLLIDE - COPY EACH FILE TO /etc/systemd/system/:

1 sg-trend.service:
[Unit]
Description=SG Trend - Sense Trend
After=network.target
Before=sg-score.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-trend.py
[Install]
WantedBy=multi-user.target

2 sg-score.service:
[Unit]
Description=SG Score - Score Trend
After=sg-trend.service
Before=sg-build.service
Requires=sg-trend.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-score.py
[Install]
WantedBy=multi-user.target

3 sg-build.service:
[Unit]
Description=SG Build - Build Draft
After=sg-score.service
Before=sg-check.service
Requires=sg-score.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-build.py
[Install]
WantedBy=multi-user.target

4 sg-check.service:
[Unit]
Description=SG Check - Quality Gate 10/10
After=sg-build.service
Before=sg-launch.service
Requires=sg-build.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-check.py
[Install]
WantedBy=multi-user.target

5 sg-launch.service:
[Unit]
Description=SG Launch - Draft Ready Wait Human Approve
After=sg-check.service
Before=sg-money.service
Requires=sg-check.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-launch.py
[Install]
WantedBy=multi-user.target

6 sg-money.service:
[Unit]
Description=SG Money - Invoice Only SG Approves Payout
After=sg-launch.service
Before=sg-report.service
Requires=sg-launch.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-money.py
[Install]
WantedBy=multi-user.target

7 sg-backup.service:
[Unit]
Description=SG Backup - 3 Copies
After=sg-money.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-backup.py
[Install]
WantedBy=multi-user.target

8 sg-security.service:
[Unit]
Description=SG Security - Matrix 5/5 Always
After=network.target
[Service]
Type=simple
ExecStart=/usr/bin/python3 /opt/sg/sg-security.py
Restart=always
[Install]
WantedBy=multi-user.target

9 sg-report.service:
[Unit]
Description=SG Report - 8pm 1 Page
After=sg-backup.service
[Service]
Type=oneshot
ExecStart=/usr/bin/python3 /opt/sg/sg-report.py
[Install]
WantedBy=multi-user.target

COMMANDS - RUN IN ORDER:
sudo systemctl daemon-reload
sudo systemctl enable sg-trend sg-score sg-build sg-check sg-launch sg-money sg-backup sg-security sg-report
sudo systemctl start sg-security
sudo systemctl start sg-trend
sudo systemctl status sg-trend sg-score sg-build sg-check sg-launch sg-money sg-backup sg-security sg-report

NO COLLIDE RULE: Systemd Starts 1 Unit At A Time In Order. If 1 FAIL, Next BLOCKS. Logs In /var/log/sg/. No Secrets In Logs.
WIZARD: "SG Systemd Wizard: Reload, Enable 9 Units, Start Security First, Start Trend, Check Status All, Report 8pm, Gap 0, Quiet, No Alarm."
FINAL: SG Systemd Units = 9 Units, 1 Order, No Collide, Liquid Edge, Zero Hardware, Singularity, Top Enterprise, Forever.
