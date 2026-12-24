
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project, HomeData, AboutData, Skill, EducationItem, ServiceItem, ExperienceItem, Achievement } from '../types';

// ============================================================
// DEFAULT CONTENT — Ryan Dube's real portfolio data
// Only shown if live content can't be loaded. The real content is edited in
// the admin panel and stored in JSONBin, so change it there, not here.
// ============================================================

const INITIAL_HOME: HomeData = {
  badge: 'Open to Opportunities',
  titleLine1: 'Ryan Dube',
  dynamicTitles: ['Junior Penetration Tester', 'Offensive Security', 'CPTS in Progress'],
  role: 'BSc Computer Science · Wits · Cybersecurity Intern at Cyberrey',
  description: 'Computer Science graduate moving into penetration testing. I find and exploit weaknesses in networks and web applications, and build offensive tools in Python. Looking for junior penetration testing and graduate security roles, in Johannesburg, hybrid or remote.',
  resumeUrl: '/Eugene_Ryan_Dube_CV.pdf',
  logoUrl: '/logo.png',
  githubUrl: 'https://github.com/Ryx13',
  linkedinUrl: 'https://linkedin.com/in/ryxvoid',
  instagramUrl: '',
  emailAddress: 'ryan@ryxvoid.xyz',
  htbUrl: 'https://profile.hackthebox.com/profile/019dff9b-353d-71f9-afc4-ccdd2c9bb57d',
  thmUrl: 'https://tryhackme.com/p/Ryan.muzi13',
};

const INITIAL_ABOUT: AboutData = {
  title: 'Ryan Dube',
  bio: "I'm a Computer Science graduate of the University of the Witwatersrand, moving into penetration testing. I'm currently a cybersecurity intern at Cyberrey, in structured, supervised training across the enterprise security stack. Before that, I completed MWR CyberSec's 16-week virtual internship and ran vulnerability assessments on financial infrastructure at TKN. I hold the eJPT, ICCA and ISC2 CC, and I'm working through the HTB Academy CPTS path, supported by retired HTB machines and my own Active Directory home lab. I also build offensive tooling in Python, and my full-stack experience gives me a builder's view of where applications break.",
  quote: "Understand the system deeply enough to break it—then understand it even more deeply to secure it.",
  stats: [
    { label: 'Certifications', value: '3', sub: 'eJPT · ICCA · CC' },
    { label: 'Active Since', value: '2024', sub: 'HackTheBox' },
  ],
  avatarUrl: 'https://i.ibb.co/WNtYHPmQ/Gemini-Generated-Image-xnr04bxnr04bxnr0.png',
  handle: '@ryxvoid',
  status: 'Online',
  availability: 'Junior roles from April 2027',
  currentFocus: 'Penetration Testing & Web Application Security',
};

const INITIAL_SKILLS: Skill[] = [
  { id: 's1', name: 'Python', iconName: 'Code', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  { id: 's2', name: 'Bash', iconName: 'Terminal', color: 'text-green-400', bg: 'bg-green-400/10' },
  { id: 's3', name: 'C / C++', iconName: 'Cpu', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 's4', name: 'JavaScript', iconName: 'Globe', color: 'text-yellow-300', bg: 'bg-yellow-300/10' },
  { id: 's5', name: 'React / TS', iconName: 'Layout', color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  { id: 's6', name: 'Nmap', iconName: 'Activity', color: 'text-red-400', bg: 'bg-red-400/10' },
  { id: 's7', name: 'Metasploit', iconName: 'Zap', color: 'text-orange-400', bg: 'bg-orange-400/10' },
  { id: 's8', name: 'Burp Suite', iconName: 'Shield', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 's9', name: 'Kali Linux', iconName: 'Monitor', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 's10', name: 'Wireshark', iconName: 'Activity', color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 's11', name: 'Git', iconName: 'Box', color: 'text-red-500', bg: 'bg-red-500/10' },
  { id: 's12', name: 'MySQL', iconName: 'Database', color: 'text-blue-300', bg: 'bg-blue-300/10' },
  { id: 's13', name: 'BloodHound', iconName: 'Layers', color: 'text-white', bg: 'bg-white/10' },
  { id: 's14', name: 'Impacket', iconName: 'Terminal', color: 'text-white', bg: 'bg-white/10' },
  { id: 's15', name: 'OWASP ZAP', iconName: 'Shield', color: 'text-white', bg: 'bg-white/10' },
  { id: 's16', name: 'ffuf', iconName: 'Zap', color: 'text-white', bg: 'bg-white/10' },
  { id: 's17', name: 'Nuclei', iconName: 'Activity', color: 'text-white', bg: 'bg-white/10' },
  { id: 's18', name: 'NetExec', iconName: 'Terminal', color: 'text-white', bg: 'bg-white/10' },
  { id: 's19', name: 'Java', iconName: 'Code', color: 'text-white', bg: 'bg-white/10' },
  { id: 's20', name: 'Node.js', iconName: 'Server', color: 'text-white', bg: 'bg-white/10' },
  { id: 's21', name: 'Express', iconName: 'Server', color: 'text-white', bg: 'bg-white/10' },
  { id: 's22', name: 'MongoDB', iconName: 'Database', color: 'text-white', bg: 'bg-white/10' },
];

const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: 'e1',
    year: 'Feb 2024 – Dec 2026',
    title: 'Bachelor of Science in Computer Science',
    institution: 'University of the Witwatersrand, Johannesburg',
    color: 'purple',
    status: 'Completed',
  },
  {
    id: 'e2',
    year: '2023',
    title: 'High School Diploma (Sciences)',
    institution: 'Eastridge',
    color: 'blue',
    status: 'Completed',
  },
];

const INITIAL_EXPERIENCE: ExperienceItem[] = [
  {
    id: "ex4",
    year: "Sep 2026 – Present",
    role: "Cybersecurity Intern",
    company: "Cyberrey",
    description: "Structured, supervised practical training in authorised environments, with mentorship from the host company. The programme covers security operations and assessment, including vulnerability management, external attack surface management, threat and breach intelligence, threat detection and security automation. It also covers enterprise security, from DNS security and SASE/SSE to identity and privileged access, AI security, OT/ICS and GRC.",
    tech: ["Vulnerability Management", "Attack Surface Management", "Threat Intelligence", "Threat Detection", "Security Automation"],
    logo: "CR",
  },
  {
    id: "ex3",
    year: "Mar 2026 - Jun 2026",
    role: "Cyber Security Virtual Intern",
    company: "MWR CyberSec",
    description: "A 16-week remote internship in web application security. I exploited authentication bypass, DOM and reflected XSS, CSRF, SQL injection, RCE and SSL/TLS misconfigurations in dedicated TryHackMe labs. For the capstone, I compromised an enterprise-style web environment through recon, enumeration and chained exploitation.",
    tech: ["Web Application Security", "Penetration Testing", "Vulnerability Assessment", "Ethical Hacking", "Burp Suite", "Nmap"],
    logo: "https://i.ibb.co/bjcgK1jh/mwr.png",
  },
  {
    id: "ex2",
    year: "Feb 2025 – Dec 2025",
    role: "IT Security & Application Development Intern",
    company: "TKN Accounting and Services",
    description: "Ran vulnerability assessments across internal financial infrastructure, rating findings by CVSS severity with remediation guidance. Turned technical exploitation paths into plain-language risk reports for non-technical leadership. Built and secured a client-facing web application in React and TypeScript, with input validation, hardened authentication and OWASP Top 10 mitigations throughout development.",
    tech: ["Vulnerability Assessment", "React", "TypeScript", "Risk Reporting", "SDLC Security"],
    logo: "TKN",
  },
  {
    id: "ex1",
    year: "Apr 2024 – Dec 2025",
    role: "Offensive Security Trainee",
    company: "The Cimplicity Institute",
    description: "Structured offensive security training and mentorship that prepared me for the eJPT, ICCA and ISC2 CC certifications. The institute sponsored me to attend the ITWeb Security Summit in 2025, and again in 2026 after I completed the programme, where I met practitioners from across the South African security industry.",
    tech: ["Penetration Testing", "Network Security", "Ethical Hacking", "Threat Emulation"],
    logo: "CI",
  },
];

const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv1',
    title: 'Penetration Testing',
    description: 'Simulated offensive security engagements targeting web applications, internal networks, and exposed services to identify and document exploitable vulnerabilities.',
    iconName: 'Shield',
  },
  {
    id: 'srv2',
    title: 'Vulnerability Assessment',
    description: 'Systematic identification and prioritisation of security weaknesses across infrastructure, with risk-rated findings and actionable remediation guidance for technical and executive audiences.',
    iconName: 'Activity',
  },
  {
    id: 'srv3',
    title: 'Secure Web Development',
    description: 'Building full-stack web applications with security baked in from the start — input validation, authentication hardening, secure API design, and SDLC integration.',
    iconName: 'Globe',
  },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "1785596709223",
    imageUrl: "https://i.ibb.co/ksx4wqvd/Silentium.png",
    label: "Machine Completed",
    platform: "HTB",
    date: "2026-07-22",
  },
  {
    id: "1785596682254",
    imageUrl: "https://i.ibb.co/93tDx2qG/Refactor.png",
    label: "Machine Completed",
    platform: "HTB",
    date: "2026-07-10",
  },
  {
    id: "1785594721560",
    imageUrl: "https://i.ibb.co/mVb7pYbd/Enigma.png",
    label: "Machine Completed",
    platform: "HTB",
    date: "2026-07-09",
  },
];

const INITIAL_ITEMS: Project[] = [
  {
    id: "1783561313091",
    number: "01",
    title: "RVR — Ryxvoid Recon Framework",
    role: "Solo Developer · Red Team Tooling · Python",
    category: "project",
    description: "A Python recon framework for Kali Linux that looks at what is open on a target, runs only the tools that fit, and writes a full penetration test report.",
    thumbnailUrl: "https://i.ibb.co/RTzG9Xjr/Screenshot-2026-07-09-04-53-18.png",
    techStack: ["Python", "Nmap", "ffuf", "Nuclei", "NetExec", "Impacket", "BloodHound", "Certipy", "searchsploit", "Rich", "ReportLab", "Gemini API"],
    date: "Jul 9, 2026",
    githubLink: "https://github.com/Ryx13/rvr",
    highlights: {"problem": "Most recon scripts run every tool against every target. That is slow, noisy and leaves you with scattered output to write up by hand.", "built": "A Python command-line framework that scans first, then starts only the modules that match the open ports, from web fuzzing to Active Directory checks.", "result": "One command takes a target from port scan to a severity-ranked PDF and Markdown report. I use and test it on Hack The Box machines."},
    keyFeatures: ["Runs only the modules that match the open ports, and shows why each one was triggered", "Active Directory checks: Kerbrute, AS-REP roasting, BloodHound collection and AD CS", "PDF and Markdown reports with evidence, impact and remediation for every finding", "Exploit-DB matches for every service and version it identifies", "Never uses credentials unless you pass them in yourself"],
    contentBlocks: [{"type": "header", "value": "How It Decides"}, {"type": "text", "value": "RVR starts with an Nmap sweep, then checks the open ports against a registry of modules. Each module declares its own trigger, so the tool can always explain why something ran:"}, {"type": "list", "items": ["**SMB** enumeration runs if port 139 or 445 is open", "**Kerberos** checks run if port 88 is open", "**BloodHound** runs when Kerberos and LDAP are both open, which usually means a Domain Controller", "**Web** checks run for any common web port, including virtual hosts, API endpoints and certificate names", "**Exploit-DB** correlation runs for every service with a version"]}, {"type": "header", "value": "Reports"}, {"type": "text", "value": "The report is the deliverable, so RVR builds it from the same findings every time: a severity-ranked list with evidence, impact and remediation, then attack paths, a remediation roadmap and technical appendices. It is written as a PDF to hand over and as Markdown to work from."}],
  },
  {
    id: "1798136114210",
    number: "02",
    title: "Clinic Appointment & Queue Management",
    role: "Team of six · Software Design, Wits",
    category: "project",
    description: "A clinic booking and live queue system for patients, staff and admins, built by a team of six, tested in GitHub Actions and deployed to Azure.",
    thumbnailUrl: "https://i.ibb.co/cXp2tnXc/upload.png",
    techStack: ["React", "Node.js", "Express", "MongoDB", "Auth0", "Jest", "GitHub Actions", "Azure"],
    date: "May 24, 2026",
    githubLink: "https://github.com/frAgile-software/Clinic-Appointment-and-Queue-Management",
    highlights: {"problem": "Patients need to book clinic visits and see their place in the queue, while staff and admins need to manage the same day from their side.", "built": "The patient dashboard, Auth0 login connected to our MongoDB user model, and cancelling and rescheduling with a 24-hour cut-off for patients.", "result": "A deployed system with automated tests on the client and server, and a module mark of 80%."},
    keyFeatures: [],
    contentBlocks: [{"type": "text", "value": "This was our third-year Software Design project at Wits: a web app where patients book clinic appointments and follow a live queue, and staff and admins manage them.\n\nThe client is built in React and the API in Node.js and Express, with MongoDB for storage and Auth0 for login. Pull requests run the Jest tests in GitHub Actions, and changes merged to main are deployed to Azure.\n\nMy part was the patient dashboard, connecting Auth0 login to our MongoDB user model, and cancelling and rescheduling appointments with a 24-hour cut-off for patients."}, {"type": "image", "value": "https://i.ibb.co/67jDsMBb/upload.png", "caption": "Booking an appointment: choosing a date and an open time slot (test data)"}, {"type": "image", "value": "https://i.ibb.co/6J1JZ2Pq/upload.png", "caption": "The admin dashboard, where an admin picks a clinic to manage (test account)"}, {"type": "image", "value": "https://i.ibb.co/qYPYMnmk/upload.png", "caption": "Average queue wait time per hour, with CSV and PDF export (test data, not real clinic figures)"}],
  },
  {
    id: '1785597334357',
    number: '03',
    title: 'Secure Full-Stack E-Commerce Application',
    role: 'Group Project',
    category: 'project',
    description: 'An Android e-commerce application built around secure authentication flows, parameterised queries, and session management — with OWASP Top 10 mitigations applied throughout the architecture rather than bolted on afterward.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=2070',
    techStack: ['Java', 'Android SDK', 'MySQL', 'JDBC'],
    date: 'May 1, 2025',
    keyFeatures: [
      'Authentication flow designed against credential-stuffing and session-fixation risks',
      'Parameterised queries throughout — no string-concatenated SQL',
      'Session management with explicit expiry and invalidation on logout',
      'Architecture reviewed against the OWASP Top 10 at the design stage, not just the code stage',
    ],
    githubLink: 'https://github.com/21Ethan/MobileMarketRep.git',
    contentBlocks: [
      { type: 'header', value: 'The Problem' },
      { type: 'text', value: "Most student e-commerce projects focus on features first and security as an afterthought. I wanted to build one the other way round: pick the OWASP Top 10 as the design constraint from day one, then build the shopping-cart features inside that boundary." },
      { type: 'header', value: 'Methodology' },
      { type: 'text', value: 'Every database interaction goes through parameterised JDBC queries — no raw string concatenation, which closes off classic SQL injection. Authentication uses hashed credential storage and a session model with explicit timeouts and server-side invalidation on logout, rather than trusting the client to discard a token. Input validation is applied on both the Android client and again at the point the app talks to MySQL, since client-side checks alone are trivially bypassed.' },
      { type: 'header', value: 'Tools & Stack' },
      { type: 'list', items: ['Java / Android SDK for the client application', 'MySQL for persistence', 'JDBC with parameterised queries for all data access', 'Manual threat-modelling pass against the OWASP Top 10 during design'] },
      { type: 'header', value: 'Challenges' },
      { type: 'text', value: "Session management on Android is easy to get subtly wrong — it's tempting to just keep a token in memory and call it done. Making logout actually invalidate the session server-side (not just clear local state) and handling app-backgrounding without leaking an active session took more iteration than the actual shopping-cart logic did." },
      { type: 'header', value: 'Result' },
      { type: 'text', value: "A working Android application where authentication, session handling, and data access were all built against a specific threat model (the OWASP Top 10) rather than retrofitted — the same mindset I now apply when assessing other people's applications." },
    ],
  },
  {
    id: '1785597599471',
    number: '04',
    title: 'CLI File Organizer',
    role: 'Independent Project',
    category: 'project',
    description: 'A Python command-line utility that automatically sorts files into category folders by extension, with a dry-run mode, non-recursive/hidden-file safety checks, and collision-safe renaming so nothing ever gets silently overwritten.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?q=80&w=2070',
    techStack: ['Python', 'pathlib', 'argparse', 'shutil'],
    date: 'Dec 26, 2025',
    keyFeatures: [
      'Sorts files across 7 categories covering 60 recognised file extensions',
      '--dry-run flag previews every planned move before anything happens',
      'Skips hidden files and directories — never operates recursively',
      'Collision-safe: automatically appends a counter instead of overwriting existing files',
    ],
    githubLink: 'https://github.com/Ryx13/Python-CLI-File-Organizer.git',
    contentBlocks: [
      { type: 'header', value: 'The Problem' },
      { type: 'text', value: 'A cluttered Downloads folder is a small problem, but it is also a good excuse to practise writing a CLI tool that is actually safe to run unattended — one wrong `shutil.move` and you have silently destroyed a file.' },
      { type: 'header', value: 'Methodology' },
      { type: 'text', value: 'The script maps 60 file extensions to 7 categories (Images, Videos, Music, Documents, Archives, Scripts, Executables — anything unmatched falls into "Others"). Before any file is touched, two safety checks run: hidden files (dotfiles) are skipped, and the scan is strictly non-recursive so it never wanders into subdirectories unexpectedly. A `--dry-run` flag runs the entire categorisation pass and prints exactly what would move where, without moving anything — letting you sanity-check the plan before committing to it.' },
      { type: 'header', value: 'Tools & Stack' },
      { type: 'list', items: ['Python 3 standard library only — no external dependencies', 'pathlib for filesystem traversal', 'argparse for the CLI interface', 'shutil.move for the actual file operations'] },
      { type: 'header', value: 'Challenges' },
      { type: 'text', value: 'The easiest way to lose data with a script like this is a silent overwrite when two files share a name across categories. The fix was a `get_unique_filename` helper that checks the destination before every move and appends an incrementing counter (`file_1.txt`, `file_2.txt`, ...) whenever a collision would occur, so nothing is ever silently clobbered.' },
      { type: 'header', value: 'Result' },
      { type: 'text', value: 'A small, dependency-free utility that is safe to point at a real Downloads folder — dry-run first, hidden files and subdirectories left untouched, and zero risk of overwriting an existing file. Full source below.' },
      { type: 'code', language: 'python', value: `#!/usr/bin/env python3

import os
import shutil
import argparse
from pathlib import Path

# --- CONFIGURATION ---
CATEGORIES = {
    "Images":    ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp', '.tiff', '.ico'],
    "Videos":    ['.mp4', '.mkv', '.mov', '.avi', '.flv', '.wmv', '.webm', '.m4v'],
    "Music":     ['.mp3', '.wav', '.aac', '.flac', '.ogg', '.wma', '.m4a'],
    "Documents": ['.pdf', '.docx', '.doc', '.txt', '.xlsx', '.xls', '.pptx', '.ppt', '.csv', '.md', '.odt'],
    "Archives":  ['.zip', '.rar', '.tar', '.gz', '.7z', '.iso', '.bz2', '.xz'],
    "Scripts":   ['.py', '.sh', '.js', '.php', '.html', '.css', '.cpp', '.c', '.java', '.rb', '.pl'],
    "Executables": ['.exe', '.msi', '.deb', '.rpm', '.bin', '.appimage']
}

def get_category(extension):
    """Finds the category key based on the file extension."""
    for category, extensions in CATEGORIES.items():
        if extension.lower() in extensions:
            return category
    return "Others"

def get_unique_filename(destination_folder, filename):
    """
    Checks if a file exists. If it does, appends a counter
    (e.g., file_1.txt) to avoid overwriting.
    """
    name, ext = os.path.splitext(filename)
    counter = 1
    new_filename = filename
    destination_path = destination_folder / new_filename

    while destination_path.exists():
        new_filename = f"{name}_{counter}{ext}"
        destination_path = destination_folder / new_filename
        counter += 1

    return destination_path

def sort_files(target_dir, dry_run=False):
    target_path = Path(target_dir)

    if not target_path.exists():
        print(f"Error: The directory '{target_dir}' does not exist.")
        return

    print(f"Scanning directory: {target_path}")
    if dry_run:
        print("--- DRY RUN MODE: No files will be moved ---")

    files_moved = 0

    # Iterate over items in the directory
    for item in target_path.iterdir():
        # SAFETY CHECK 1: Ignore Hidden Files
        if item.name.startswith('.'):
            continue

        # SAFETY CHECK 2: Non-Recursive (Skip Directories)
        if item.is_dir():
            continue

        # Determine Category
        category = get_category(item.suffix)
        dest_folder = target_path / category

        # Calculate final path with conflict handling
        final_path = get_unique_filename(dest_folder, item.name)

        # Action Phase
        if dry_run:
            print(f"[Would Move] {item.name} -> {category}/{final_path.name}")
        else:
            # Create category folder if it doesn't exist
            dest_folder.mkdir(exist_ok=True)

            try:
                shutil.move(str(item), str(final_path))
                print(f"[Moved] {item.name} -> {category}/{final_path.name}")
                files_moved += 1
            except Exception as e:
                print(f"[Error] Could not move {item.name}: {e}")

    if dry_run:
        print("\\nDry run complete. No changes made.")
    else:
        print(f"\\nDone! Sorted {files_moved} files.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Sort files in a directory by extension.")
    parser.add_argument("path", help="The directory path to sort (e.g., /home/kali/Downloads)")
    parser.add_argument("--dry-run", action="store_true", help="Simulate the sorting without moving files")

    args = parser.parse_args()

    sort_files(args.path, args.dry_run)
` },
    ],
  },
  {
    id: 'c1',
    number: '01',
    title: 'eJPT — Junior Penetration Tester',
    role: 'INE Security',
    category: 'certificate',
    description: 'Practical entry-level penetration testing certification validating real-world network and web application offensive skills through a fully simulated engagement.',
    thumbnailUrl: 'https://i.ibb.co/kgb8VCgJ/ine-ejpt.png',
    techStack: ['Penetration Testing', 'Network Exploitation', 'Web App Security'],
    date: 'Jan 17, 2026',
    keyFeatures: ['Fully practical exam format', 'Simulated real-world engagement', 'INE Security certified'],
    contentBlocks: [
      { type: 'text', value: 'The INE eJPT (Junior Penetration Tester) is a hands-on, practical certification that validates real-world penetration testing skills. Unlike multiple-choice theory exams, the eJPT places candidates inside a live simulated network and requires them to perform actual enumeration, exploitation, and post-exploitation tasks.' },
      { type: 'text', value: 'Preparing for this cert sharpened my methodology significantly — specifically around structured enumeration with Nmap, identifying low-hanging fruit in network services, and chaining findings into a coherent attack path rather than running tools blindly.' }
    ],
  },
  {
    id: 'c2',
    number: '02',
    title: 'ICCA — INE Certified Cloud Associate',
    role: 'INE Security',
    category: 'certificate',
    description: 'Foundation-level cloud security certification covering core cloud concepts, security posture, and attack vectors across major cloud providers.',
    thumbnailUrl: 'https://i.ibb.co/k6wLPQpt/ine-icca-1.png',
    techStack: ['Cloud Security', 'AWS', 'Azure Fundamentals'],
    date: 'Jan 15, 2026',
    keyFeatures: ['Cloud security fundamentals', 'Attack surface awareness', 'Multi-cloud scope'],
    contentBlocks: [
      { type: 'text', value: 'The ICCA provided me with foundational cloud security knowledge that complements offensive security well. As more enterprise infrastructure moves to cloud environments, understanding cloud-specific attack surfaces — IAM misconfiguration, exposed storage buckets, metadata service abuse — is increasingly essential for penetration testers.' },
    ],
  },
  {
    id: 'c3',
    number: '03',
    title: 'CC — Certified in Cybersecurity',
    role: 'ISC2',
    category: 'certificate',
    description: 'Entry-level cybersecurity certification from ISC2 covering foundational security principles, access controls, network security, and incident response.',
    thumbnailUrl: 'https://i.ibb.co/7Nd7tgMr/ISC2-CC.png',
    techStack: ['Security Principles', 'Access Control', 'Incident Response'],
    date: 'Aug 1, 2025',
    keyFeatures: ['ISC2 globally recognised', 'Security principles foundation', 'Covers GRC fundamentals'],
    contentBlocks: [
      { type: 'text', value: 'The ISC2 CC gave me a solid grounding in foundational security concepts — particularly around access control models, the CIA triad, and incident response principles. While my focus is offensive, understanding the defensive and governance landscape makes me a more effective tester who can communicate findings in terms of business risk.' },
    ],
  },
  {
    id: "1783535071038",
    number: "04",
    title: "MWR CyberSec - Virtual Internship",
    role: "MWR CyberSec",
    category: "certificate",
    description: "A 16-week offensive security internship covering web application attacks, ending in an unguided capstone.",
    thumbnailUrl: "https://i.ibb.co/93Vp9LHS/Whats-App-Image-2026-07-08-at-19-59-13.jpg",
    techStack: ["Burp Suite", "TryHackMe", "Kali Linux", "Nmap"],
    date: "Jun 1, 2026",
    keyFeatures: ["Enterprise Infrastructure Compromise", "Targeted Exploitation Labs", "Builder-Breaker Remediation"],
    contentBlocks: [{"type": "text", "value": "A 16-week offensive security programme in web application vulnerability assessment and exploitation, taught through TryHackMe environments. It covered core weaknesses from authentication bypass to injection flaws, and ended in an unguided capstone: the full compromise of a simulated enterprise web infrastructure."}],
  },
  {
    id: "1798137877608",
    number: "05",
    title: "Information Security Developer Certification",
    role: "freeCodeCamp",
    category: "certificate",
    description: "A project-based information security certification, earned by building five applications that pass freeCodeCamp's automated tests.",
    thumbnailUrl: "https://i.ibb.co/FLTmzHbL/upload.png",
    techStack: ["Information Security", "Secure Web Development"],
    date: "Jul 25, 2025",
    keyFeatures: [],
    contentBlocks: [{"type": "text", "value": "freeCodeCamp's Information Security certification represents around 300 hours of work and is earned by building projects. I built five: a stock price checker, an anonymous message board, a port scanner, a SHA-1 password cracker and a secure real-time multiplayer game.\n\n[Verify this certificate on freeCodeCamp](https://freecodecamp.org/certification/fcc92724d6e-6cb3-4d26-a677-65e4c7d3313d/information-security-v7)"}],
  },
  {
    id: "b1",
    number: "01",
    title: "Earning the eJPT and ICCA: A Practical Leap into Offensive Security",
    role: "Ryan Dube",
    category: "blog",
    description: "A honest walkthrough of how I prepared for and passed the INE eJPT — what worked, what didn't, and what I wish I knew before starting.",
    thumbnailUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070",
    techStack: ["eJPT", "Penetration Testing", "ICCA"],
    date: "Feb 2026",
    contentBlocks: [{"type": "text", "value": "A honest walkthrough of how I prepared for and passed the INE eJPT — what worked, what didn't, and what I wish I knew before starting."}, {"type": "note", "value": "The full article could not be loaded just now. Please try again in a few minutes."}],
  },
  {
    id: "1781338258000",
    number: "02",
    title: "Reflections on the 21st ITWeb Security Summit: Navigating the Evolving Threat Landscape",
    role: "Ryan Dube",
    category: "blog",
    description: "What I took away from the 21st ITWeb Security Summit, from the darknet and deepfakes to thinking like an attacker.",
    thumbnailUrl: "https://i.ibb.co/bgRs1mdp/Whats-App-Image-2026-06-13-at-10-23-33.jpg",
    techStack: ["AI", "Tech Insights", "Cybersecurity", "Deepfakes", "Phishing", "Darknet", "DarkWeb"],
    date: "Jun 13, 2026",
    contentBlocks: [{"type": "text", "value": "What I took away from the 21st ITWeb Security Summit, from the darknet and deepfakes to thinking like an attacker."}, {"type": "note", "value": "The full article could not be loaded just now. Please try again in a few minutes."}],
  },
  {
    id: "1783534445719",
    number: "03",
    title: "Breaking What I Build: My 16-Week Web App Security Deep Dive with MWR CyberSec",
    role: "Ryan Dube",
    category: "blog",
    description: "Sixteen weeks of breaking web applications with MWR CyberSec: what I learned and how the capstone tested it.",
    thumbnailUrl: "https://i.ibb.co/jPtn9yCw/document-marketing-strategy-business-concept.jpg",
    techStack: ["Web Security", "TryHackMe", "Offensive Security", "Penetration Testing"],
    date: "Jul 8, 2026",
    contentBlocks: [{"type": "text", "value": "Sixteen weeks of breaking web applications with MWR CyberSec: what I learned and how the capstone tested it."}, {"type": "note", "value": "The full article could not be loaded just now. Please try again in a few minutes."}],
  },
  {
    id: "1785597850224",
    number: "04",
    title: "BSides Joburg 2026: A Day Well Spent With the Community",
    role: "Ryan Dube",
    category: "blog",
    description: "Notes from BSides Joburg 2026 — malware triage in ten minutes, South Africa's cybersecurity skills pipeline, a biological mental model for AI agents, and what lockpicking has in common with penetration testing.",
    thumbnailUrl: "https://i.ibb.co/1YYbqxvc/IMG-5157.jpg",
    techStack: ["AI", "Tech Insights"],
    date: "Aug 1, 2026",
    contentBlocks: [{"type": "text", "value": "Notes from BSides Joburg 2026 — malware triage in ten minutes, South Africa's cybersecurity skills pipeline, a biological mental model for AI agents, and what lockpicking has in common with penetration testing."}, {"type": "note", "value": "The full article could not be loaded just now. Please try again in a few minutes."}],
  },
];

interface DataContextType {
  loading: boolean; // true until live content has arrived (or clearly isn't coming)
  home: HomeData;
  about: AboutData;
  skills: Skill[];
  education: EducationItem[];
  experience: ExperienceItem[];
  services: ServiceItem[];
  achievements: Achievement[];
  items: Project[];
  projects: Project[];
  certificates: Project[];
  blogs: Project[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const DEFAULTS = {
  home: INITIAL_HOME,
  about: INITIAL_ABOUT,
  skills: INITIAL_SKILLS,
  education: INITIAL_EDUCATION,
  experience: INITIAL_EXPERIENCE,
  services: INITIAL_SERVICES,
  achievements: INITIAL_ACHIEVEMENTS,
  items: INITIAL_ITEMS,
};

const MAX_WAIT_MS = 4000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Public pages only ever READ content here. Editing lives in components/admin,
// which loads its own copy, so nothing on the public site can overwrite content.
export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [content, setContent] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopped = false;
    const giveUpWaiting = setTimeout(() => setLoading(false), MAX_WAIT_MS);
    (async () => {
      for (let attempt = 0; attempt < 3 && !stopped; attempt++) {
        try {
          const response = await fetch('/api/data');
          const { record } = await response.json();
          if (response.ok && record && !stopped) {
            setContent((current) => ({ ...current, ...record }));
            break;
          }
        } catch {
          // try again below
        }
        await wait(1500);
      }
      if (!stopped) setLoading(false);
    })();
    return () => { stopped = true; clearTimeout(giveUpWaiting); };
  }, []);

  const byCategory = (category: Project['category']) => content.items.filter((i) => i.category === category);

  return (
    <DataContext.Provider value={{
      loading,
      ...content,
      projects: byCategory('project'),
      certificates: byCategory('certificate'),
      blogs: byCategory('blog'),
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) throw new Error('useData must be used within a DataProvider');
  return context;
};
