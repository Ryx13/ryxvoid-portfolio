
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project, HomeData, AboutData, Skill, EducationItem, ServiceItem, ExperienceItem, Comment, Message, Achievement } from '../types';

// ============================================================
// DEFAULT CONTENT — Ryan Dube's real portfolio data
// Edit here directly, OR use the Admin panel (which saves to JSONBin).
// The site loads these instantly — no API call on page load.
// ============================================================

const INITIAL_HOME: HomeData = {
  badge: 'Open to Opportunities',
  titleLine1: 'RYXVOID',
  dynamicTitles: ['Penetration Tester', 'Offensive Security', 'Red Team Operator'],
  role: 'BSc Computer Science · Wits · 2027',
  description: 'Offensive security student focused on penetration testing, network exploitation, and building tools that bridge the gap between engineering and attack surface reduction.',
  resumeUrl: '/Eugene_Ryan_Dube_CV.pdf',
  logoUrl: '/logo.png',
  githubUrl: 'https://github.com/Ryx13',
  linkedinUrl: 'https://linkedin.com/in/ryxvoid',
  instagramUrl: '',
  emailAddress: 'ryanmuzi13@gmail.com',
  htbUrl: 'https://app.hackthebox.com/users/ryxvoid',
  thmUrl: 'https://tryhackme.com/p/Ryan.muzi13',
};

const INITIAL_ABOUT: AboutData = {
  title: 'Ryan Dube',
  bio: "I'm a final-year Computer Science student at the University of the Witwatersrand, Johannesburg, with a sharp focus on offensive security and penetration testing. My approach is rooted in a builder-breaker mindset: I leverage a deep understanding of full-stack systems to identify, exploit, and remediate vulnerabilities across networks and web applications. I hold the INE eJPT, INE ICCA, and ISC2 CC certifications, and I'm actively progressing through HackTheBox toward the CPTS. Beyond certifications, I build custom offensive tooling, conduct adversary simulation in my home lab, and execute vulnerability assessments for financial infrastructure.",
  quote: "Understand the system deeply enough to break it—then understand it even more deeply to secure it.",
  stats: [
    { label: 'Certifications', value: '3', sub: 'eJPT · ICCA · CC' },
    { label: 'Active Since', value: '2024', sub: 'HackTheBox' },
  ],
  avatarUrl: '',
  handle: '@ryxvoid',
  status: 'Online',
  availability: 'Open to Internships',
  currentFocus: 'Offensive Security & Penetration Testing',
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
];

const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: 'e1',
    year: '2023 – 2027',
    title: 'Bachelor of Science in Computer Science',
    institution: 'University of the Witwatersrand, Johannesburg',
    color: 'purple',
    status: 'Ongoing',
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
    id: 'ex1',
    year: 'Apr 2024 – Dec 2025',
    role: 'Offensive Security Trainee',
    company: 'The Cimplicity Institute',
    description: 'Executed advanced hands-on simulated network penetration tests, focusing on modern attack methodologies, threat emulation, and defensive evasion. Deployed ethical hacking frameworks within simulated enterprise environments to map attack vectors and validate defensive controls.',
    tech: ['Penetration Testing', 'Network Security', 'Ethical Hacking', 'Threat Emulation'],
    logo: 'CI',
  },
  {
    id: 'ex2',
    year: 'Feb 2025 – Dec 2025',
    role: 'Security Intern',
    company: 'TKN Accounting and Services',
    description: 'Executed comprehensive vulnerability assessments across internal financial infrastructure, identifying critical security gaps. Translated technical exploitation paths into business-aligned risk reports for executive stakeholders. Engineered and secured a client-facing enterprise web application using React and TypeScript with secure coding practices integrated into the SDLC.',
    tech: ['Vulnerability Assessment', 'React', 'TypeScript', 'Risk Reporting', 'SDLC Security'],
    logo: 'TKN',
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

// No screenshots uploaded yet — add them from the Admin > Achievements panel.
const INITIAL_ACHIEVEMENTS: Achievement[] = [];

const INITIAL_ITEMS: Project[] = [
  {
    id: 'p1',
    number: '01',
    title: 'AI-Assisted Reconnaissance Tool',
    role: 'Independent Project',
    category: 'project',
    description: 'A Python CLI that chains automated Nmap service-version detection into Gemini-API-driven CVE correlation — collapsing a multi-step manual recon workflow into a single automated pass with CVSS-scored, exploit-ready output.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2070',
    techStack: ['Python', 'Gemini API', 'Nmap', 'NVD CVE Database', 'searchsploit'],
    date: '2025 – Present',
    keyFeatures: [
      'Automated Nmap service-version scan as the recon entry point',
      'Gemini-API-driven correlation of discovered services against known CVEs',
      'Cross-references the NVD API and local searchsploit for exploit availability',
      'Structured, CVSS-scored output with suggested exploitation paths',
    ],
    githubLink: '',
    contentBlocks: [
      { type: 'header', value: 'The Problem' },
      { type: 'text', value: 'Early-stage recon on a target usually means running an Nmap scan, then manually cross-referencing every discovered service and version string against CVE databases and exploit-db one at a time. It is mechanical, slow, and easy to miss something when a target exposes a dozen services.' },
      { type: 'header', value: 'Methodology' },
      { type: 'text', value: 'The tool runs an Nmap service/version detection scan against the target, parses the structured output, and feeds each identified service and version into the Gemini API alongside a prompt engineered to return matching CVEs with CVSS scores and a plain-English summary of exploitability. Each result is then cross-checked against the NVD API and a local searchsploit index, so the final report only surfaces CVEs that have a corroborated entry rather than a hallucinated one.' },
      { type: 'header', value: 'Tools & Stack' },
      { type: 'list', items: ['Python for orchestration and output formatting', 'Nmap for service/version detection', 'Google Gemini API for CVE correlation and summarisation', 'NVD REST API for CVE verification', 'Local searchsploit index for exploit availability'] },
      { type: 'header', value: 'Challenges' },
      { type: 'text', value: "The main risk with LLM-assisted CVE matching is hallucination — the model confidently naming a CVE that doesn't apply. Cross-verifying every Gemini-suggested CVE against the NVD API before it reaches the final report was the fix: anything the API can't corroborate gets flagged as unverified rather than presented as fact." },
      { type: 'header', value: 'Result' },
      { type: 'text', value: 'What used to be a multi-step manual loop — scan, look up each service by hand, cross-reference exploit-db, write it all down — is now a single command producing a structured, CVSS-scored report with corroborated CVEs and suggested exploitation paths.' },
    ],
  },
  {
    id: 'p2',
    number: '02',
    title: 'Secure Full-Stack E-Commerce Application',
    role: 'Independent Project',
    category: 'project',
    description: 'An Android e-commerce application built around secure authentication flows, parameterised queries, and session management — with OWASP Top 10 mitigations applied throughout the architecture rather than bolted on afterward.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=2070',
    techStack: ['Java', 'Android SDK', 'MySQL', 'JDBC'],
    date: '2025',
    keyFeatures: [
      'Authentication flow designed against credential-stuffing and session-fixation risks',
      'Parameterised queries throughout — no string-concatenated SQL',
      'Session management with explicit expiry and invalidation on logout',
      'Architecture reviewed against the OWASP Top 10 at the design stage, not just the code stage',
    ],
    githubLink: '',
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
    id: 'p3',
    number: '03',
    title: 'CLI File Organizer',
    role: 'Independent Project',
    category: 'project',
    description: 'A Python command-line utility that automatically sorts files into category folders by extension, with a dry-run mode, non-recursive/hidden-file safety checks, and collision-safe renaming so nothing ever gets silently overwritten.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?q=80&w=2070',
    techStack: ['Python', 'pathlib', 'argparse', 'shutil'],
    date: '2025',
    keyFeatures: [
      'Sorts files across 7 categories covering 60 recognised file extensions',
      '--dry-run flag previews every planned move before anything happens',
      'Skips hidden files and directories — never operates recursively',
      'Collision-safe: automatically appends a counter instead of overwriting existing files',
    ],
    githubLink: '',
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
    id: 'p4',
    number: '04',
    title: 'Portfolio & Security Blog — ryxvoid.xyz',
    role: 'Independent Project',
    category: 'project',
    description: 'This site. A React/TypeScript portfolio hardened with a strict CSP, HSTS, and a Netlify Functions backend that keeps every credential server-side — including a from-scratch rate-limited authentication system for the admin panel.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070',
    techStack: ['React', 'TypeScript', 'Vite', 'Netlify Functions', 'Content Security Policy'],
    date: '2025 – Present',
    keyFeatures: [
      'Strict Content-Security-Policy, HSTS, and clickjacking/MIME-sniffing protections',
      'Netlify Functions backend so no API key or credential ever ships to the browser',
      'Server-side, rate-limited, scrypt-hashed admin authentication with HttpOnly session cookies',
      'Interactive admin CMS covering content, messages, and security configuration',
    ],
    githubLink: 'https://github.com/Ryx13/ryxvoid-portfolio',
    contentBlocks: [
      { type: 'header', value: 'The Problem' },
      { type: 'text', value: 'The first version of this site was a fully static SPA: the admin password hash and the API keys for content storage and image hosting were all bundled directly into the client-side JavaScript. Functional, but anyone opening dev tools could pull the hash out for offline brute-forcing, or just lift the write key and edit the site content directly — the login screen was cosmetic sitting on top of that.' },
      { type: 'header', value: 'Methodology' },
      { type: 'text', value: "I moved every secret behind a Netlify Functions backend. Login credentials are now checked server-side against a salted scrypt hash, rate-limited per IP, and on success the server issues a signed, HttpOnly, SameSite=Strict session cookie the client can't read or tamper with. A session-version counter stored server-side means a single 'log out everywhere' action instantly invalidates every previously issued token — useful if a session is ever suspected compromised. Content storage and image uploads are proxied through authenticated functions so those API keys never reach the browser either." },
      { type: 'header', value: 'Tools & Stack' },
      { type: 'list', items: ['React 19 + TypeScript + Vite for the frontend', 'Netlify Functions (Node) for the authenticated backend', 'Netlify Blobs for rate-limit counters and the login audit log', "Node's built-in scrypt for password hashing — no extra crypto dependency", 'A strict CSP, HSTS, X-Frame-Options and Permissions-Policy applied site-wide'] },
      { type: 'header', value: 'Challenges' },
      { type: 'text', value: "The subtle bug I found while doing this hardening pass: the public content-read endpoint was returning the entire stored record — including the contact-form inbox — to every visitor, because the original client-side fetch had no server in the loop to filter it. Fixing that meant the public endpoint now explicitly strips private fields before the response ever leaves the server, and the admin panel fetches the inbox through a separate authenticated endpoint." },
      { type: 'header', value: 'Result' },
      { type: 'text', value: "A portfolio that practises what it lists as a skill: no client-exposed secrets, a real authentication boundary instead of a decorative one, and a security posture that would survive someone actually looking at the network tab." },
    ],
  },
  {
    id: 'c1',
    number: '01',
    title: 'eJPT — Junior Penetration Tester',
    role: 'INE Security',
    category: 'certificate',
    description: 'Practical entry-level penetration testing certification validating real-world network and web application offensive skills through a fully simulated engagement.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070',
    techStack: ['Penetration Testing', 'Network Exploitation', 'Web App Security'],
    date: 'Jan 2026',
    keyFeatures: ['Fully practical exam format', 'Simulated real-world engagement', 'INE Security certified'],
    contentBlocks: [
      { type: 'text', value: 'The INE eJPT (Junior Penetration Tester) is a hands-on, practical certification that validates real-world penetration testing skills. Unlike multiple-choice theory exams, the eJPT places candidates inside a live simulated network and requires them to perform actual enumeration, exploitation, and post-exploitation tasks.' },
      { type: 'text', value: 'Preparing for this cert sharpened my methodology significantly — specifically around structured enumeration with Nmap, identifying low-hanging fruit in network services, and chaining findings into a coherent attack path rather than running tools blindly.' }
    ],
  },
  {
    id: 'c2',
    number: '02',
    title: 'ICCA — Certified Cloud Associate',
    role: 'INE Security',
    category: 'certificate',
    description: 'Foundation-level cloud security certification covering core cloud concepts, security posture, and attack vectors across major cloud providers.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072',
    techStack: ['Cloud Security', 'AWS', 'Azure Fundamentals'],
    date: 'Jan 2026',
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
    thumbnailUrl: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=2070',
    techStack: ['Security Principles', 'Access Control', 'Incident Response'],
    date: '2025',
    keyFeatures: ['ISC2 globally recognised', 'Security principles foundation', 'Covers GRC fundamentals'],
    contentBlocks: [
      { type: 'text', value: 'The ISC2 CC gave me a solid grounding in foundational security concepts — particularly around access control models, the CIA triad, and incident response principles. While my focus is offensive, understanding the defensive and governance landscape makes me a more effective tester who can communicate findings in terms of business risk.' },
    ],
  },
  {
    id: 'b1',
    number: '01',
    title: 'My eJPT Experience: From Zero to Passing the Practical',
    role: 'Ryan Dube',
    category: 'blog',
    description: 'A honest walkthrough of how I prepared for and passed the INE eJPT — what worked, what didn\'t, and what I wish I knew before starting.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070',
    date: 'Feb 2026',
    techStack: ['eJPT', 'Penetration Testing'],
    readTime: '8 min read',
    contentBlocks: [
      { type: 'header', value: 'Why I started with eJPT' },
      { type: 'text', value: 'After getting my ISC2 CC, I wanted something that would actually force me to hack something — not just answer questions about concepts. The eJPT from INE Security is a fully practical exam: you\'re dropped into a live lab network with no multiple choice, and you have to perform a real penetration test to find the flags.' },
      { type: 'header', value: 'Preparation: What actually worked' },
      { type: 'text', value: 'I spent about 6 weeks preparing using INE\'s free Starter Pass content and supplementing with TryHackMe. The rooms that helped most were the ones focusing on methodical enumeration — not just running Metasploit, but understanding what you\'re looking at and why. The mindset shift from "run a tool" to "understand what the tool tells you" is everything.' },
      { type: 'header', value: 'The exam itself' },
      { type: 'text', value: 'The exam environment is a real network with multiple machines. You get a letter of engagement (scope), and you work through it methodically. The most common failure mode I\'ve seen people describe is panicking and jumping to exploitation before properly enumerating. Don\'t do that. Enumerate. Document. Then exploit.' },
    ],
  },
];

interface DataContextType {
  loading: boolean;
  saveToCloud: (overrides?: any) => Promise<boolean>;
  home: HomeData;
  setHome: (data: HomeData) => void;
  about: AboutData;
  setAbout: (data: AboutData) => void;
  skills: Skill[];
  addSkill: (skill: Skill) => void;
  removeSkill: (id: string) => void;
  updateSkill: (skill: Skill) => void;
  education: EducationItem[];
  addEducation: (item: EducationItem) => void;
  removeEducation: (id: string) => void;
  updateEducation: (item: EducationItem) => void;
  experience: ExperienceItem[];
  addExperience: (item: ExperienceItem) => void;
  removeExperience: (id: string) => void;
  updateExperience: (item: ExperienceItem) => void;
  services: ServiceItem[];
  addService: (service: ServiceItem) => void;
  removeService: (id: string) => void;
  updateService: (service: ServiceItem) => void;
  achievements: Achievement[];
  addAchievement: (item: Achievement) => void;
  removeAchievement: (id: string) => void;
  updateAchievement: (item: Achievement) => void;
  projects: Project[];
  certificates: Project[];
  blogs: Project[];
  addItem: (item: Project) => void;
  removeItem: (id: string) => void;
  updateItem: (item: Project) => void;
  // Comments removed — contact form only
  messages: Message[];
  loadMessages: () => Promise<void>;
  submitContactMessage: (message: { name: string; email: string; message: string; service?: string }) => Promise<boolean>;
  removeMessage: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Start loading=false — content is static defaults, no blocking network call
  const [loading, setLoading] = useState(false);
  const [home, setHome] = useState<HomeData>(INITIAL_HOME);
  const [about, setAbout] = useState<AboutData>(INITIAL_ABOUT);
  const [skills, setSkills] = useState<Skill[]>(INITIAL_SKILLS);
  const [education, setEducation] = useState<EducationItem[]>(INITIAL_EDUCATION);
  const [experience, setExperience] = useState<ExperienceItem[]>(INITIAL_EXPERIENCE);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [items, setItems] = useState<Project[]>(INITIAL_ITEMS);
  const [messages, setMessages] = useState<Message[]>([]);

  const projects = items.filter(i => i.category === 'project');
  const certificates = items.filter(i => i.category === 'certificate');
  const blogs = items.filter(i => i.category === 'blog');

  // Load published content via the public /api/data proxy. The serverless
  // function holds the real JSONBin key and strips the private `messages`
  // inbox before this ever reaches the browser — see netlify/functions/data-get.mjs.
  useEffect(() => {
    const fetchData = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/data', { method: 'GET' });

        if (response.ok) {
          const data = await response.json();
          const record = data.record;
          if (record) {
            if (record.home) setHome(record.home);
            if (record.about) setAbout(record.about);
            if (record.skills) setSkills(record.skills);
            if (record.education) setEducation(record.education);
            if (record.experience) setExperience(record.experience);
            if (record.services) setServices(record.services);
            if (record.achievements) setAchievements(record.achievements);
            if (record.items) setItems(record.items);
          }
        } else if (retryCount < 2) {
          setTimeout(() => fetchData(retryCount + 1), 2000);
        }
      } catch (err) {
        if (retryCount < 2) setTimeout(() => fetchData(retryCount + 1), 2000);
      }
    };

    fetchData();
  }, []);

  // Admin-only: pulls the private message inbox once authenticated.
  const loadMessages = async (): Promise<void> => {
    try {
      const response = await fetch('/api/messages', { method: 'GET' });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.messages)) setMessages(data.messages);
      }
    } catch {
      // ignore — admin panel will just show an empty inbox until retried
    }
  };

  const saveToCloud = async (overrides: any = {}): Promise<boolean> => {
    const fullState = { home, about, skills, education, experience, services, achievements, items, ...overrides };
    try {
      const response = await fetch('/api/data/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullState),
      });
      return response.ok;
    } catch (err) {
      return false;
    }
  };

  const updateHome = (data: HomeData) => { setHome(data); saveToCloud({ home: data }).catch(() => {}); };
  const updateAbout = (data: AboutData) => { setAbout(data); saveToCloud({ about: data }).catch(() => {}); };

  const addSkill = (skill: Skill) => { setSkills(prev => { const n = [...prev, skill]; saveToCloud({ skills: n }).catch(() => {}); return n; }); };
  const removeSkill = (id: string) => { setSkills(prev => { const n = prev.filter(s => s.id !== id); saveToCloud({ skills: n }).catch(() => {}); return n; }); };
  const updateSkill = (u: Skill) => { setSkills(prev => { const n = prev.map(s => s.id === u.id ? u : s); saveToCloud({ skills: n }).catch(() => {}); return n; }); };

  const addEducation = (item: EducationItem) => { setEducation(prev => { const n = [...prev, item]; saveToCloud({ education: n }).catch(() => {}); return n; }); };
  const removeEducation = (id: string) => { setEducation(prev => { const n = prev.filter(e => e.id !== id); saveToCloud({ education: n }).catch(() => {}); return n; }); };
  const updateEducation = (u: EducationItem) => { setEducation(prev => { const n = prev.map(e => e.id === u.id ? u : e); saveToCloud({ education: n }).catch(() => {}); return n; }); };

  const addExperience = (item: ExperienceItem) => { setExperience(prev => { const n = [...prev, item]; saveToCloud({ experience: n }).catch(() => {}); return n; }); };
  const removeExperience = (id: string) => { setExperience(prev => { const n = prev.filter(e => e.id !== id); saveToCloud({ experience: n }).catch(() => {}); return n; }); };
  const updateExperience = (u: ExperienceItem) => { setExperience(prev => { const n = prev.map(e => e.id === u.id ? u : e); saveToCloud({ experience: n }).catch(() => {}); return n; }); };

  const addService = (service: ServiceItem) => { setServices(prev => { const n = [...prev, service]; saveToCloud({ services: n }).catch(() => {}); return n; }); };
  const removeService = (id: string) => { setServices(prev => { const n = prev.filter(s => s.id !== id); saveToCloud({ services: n }).catch(() => {}); return n; }); };
  const updateService = (u: ServiceItem) => { setServices(prev => { const n = prev.map(s => s.id === u.id ? u : s); saveToCloud({ services: n }).catch(() => {}); return n; }); };

  const addAchievement = (item: Achievement) => { setAchievements(prev => { const n = [item, ...prev]; saveToCloud({ achievements: n }).catch(() => {}); return n; }); };
  const removeAchievement = (id: string) => { setAchievements(prev => { const n = prev.filter(a => a.id !== id); saveToCloud({ achievements: n }).catch(() => {}); return n; }); };
  const updateAchievement = (u: Achievement) => { setAchievements(prev => { const n = prev.map(a => a.id === u.id ? u : a); saveToCloud({ achievements: n }).catch(() => {}); return n; }); };

  const addItem = (item: Project) => { setItems(prev => { const n = [...prev, item]; saveToCloud({ items: n }).catch(() => {}); return n; }); };
  const removeItem = (id: string) => { setItems(prev => { const n = prev.filter(i => i.id !== id); saveToCloud({ items: n }).catch(() => {}); return n; }); };
  const updateItem = (u: Project) => { setItems(prev => { const n = prev.map(i => i.id === u.id ? u : i); saveToCloud({ items: n }).catch(() => {}); return n; }); };

  // Public visitors submit via the rate-limited /api/contact function, which
  // validates + stores the message server-side. We don't hold visitor
  // messages in local state at all (the public bundle never sees the inbox).
  const submitContactMessage = async (message: { name: string; email: string; message: string; service?: string }): Promise<boolean> => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...message, website: '' }), // `website` is an honeypot field, always sent empty
      });
      return response.ok;
    } catch {
      return false;
    }
  };

  // Admin-only: deleting a message from the inbox.
  const removeMessage = (id: string) => {
    setMessages(prev => {
      const n = prev.filter(m => m.id !== id);
      saveToCloud({ messages: n }).catch(() => {});
      return n;
    });
  };

  return (
    <DataContext.Provider value={{
      loading, saveToCloud,
      home, setHome: updateHome,
      about, setAbout: updateAbout,
      skills, addSkill, removeSkill, updateSkill,
      education, addEducation, removeEducation, updateEducation,
      experience, addExperience, removeExperience, updateExperience,
      services, addService, removeService, updateService,
      achievements, addAchievement, removeAchievement, updateAchievement,
      projects, certificates, blogs, addItem, removeItem, updateItem,
      messages, loadMessages, submitContactMessage, removeMessage,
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
