// From the example run in github.com/Ryx13/rvr (README.md), shortened.
// Used until the project has a "Terminal replay" block of its own.
export const RVR_REPO = /github\.com\/Ryx13\/rvr\/?$/i;
export const RVR_CAPTION = 'Example output from RVR v2.0.0, put together from its README and demo data.';
export const RVR_SCRIPT = `$ rvr -t 10.10.11.23 --htb

     Mode   FULL PIPELINE, phases 1 → 6
   Target   10.10.11.23 (ip)
  Profile   aggressive

── Phase 2: Network Sweep ─────────────────────────────
  ✓ Port discovery: 10 open ports (24s)
  ✓ Service detection complete (31s)

── Phase 3: Conditional Enumeration ───────────────────
  ○ web         Any common web port open
  ○ smb         SMB ports 139/445 open
  ○ ldap        LDAP/AD ports 389/636/3268/3269 open
  ○ kerberos    Kerberos port 88 open
  ○ bloodhound  Kerberos + LDAP open, likely a Domain Controller
  ○ exploits    Services with versions detected
  ✓ Conditional enumeration 7/7

── Phase 3.5: HTB Workflow ────────────────────────────
  ✓ Machine hostname: dc01.support.htb
  ✓ Notes template: ~/rvr_loot/10.10.11.23/notes.md

── Scan Complete: 5m 48s ──────────────────────────────
      Risk  CRITICAL
  Findings  4 critical, 6 high, 5 medium, 2 low (17 total)
       Top  MySQL Root Empty Password, 10.10.11.23:3306
            AS-REP Roastable Accounts (2), 10.10.11.23:88
     Intel  2 AS-REP roastable, 1 kerberoastable, 2 public exploits
   Reports  report.pdf  report.md  notes.md`;

// Pages from the sample report that RVR's own test suite creates.
export const RVR_REPORT = [
  { url: '/rvr/report-cover.png', label: 'Report cover with target, risk rating and number of findings' },
  { url: '/rvr/report-findings.png', label: 'Findings with evidence, impact and remediation' },
  { url: '/rvr/report-roadmap.png', label: 'Remediation roadmap ordered by urgency' },
];
