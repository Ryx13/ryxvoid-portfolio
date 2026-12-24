
import React, { useState, useEffect, useRef } from 'react';
import { Minimize, Maximize, X, ShieldAlert } from 'lucide-react';
import { TerminalLine } from '../types';
import { useData } from './DataContext';

interface TerminalModalProps {
  onClose: () => void;
  onRequestAuth: () => void;
}

// Mock File System
const FILE_SYSTEM: Record<string, string> = {
  'resume.pdf': '[BINARY DATA] Use the GUI to download the resume.',
  'contact.txt': 'Email: {email}\nGitHub: github.com/Ryx13\nLinkedIn: linkedin.com/in/ryxvoid',
  'secrets.txt': 'ACCESS DENIED: Encrypted with AES-256.',
  'todo.list': '- Update portfolio\n- Learn Rust\n- Hack the planet',
  'about.md': 'Ryan Dube (@ryxvoid)\nOffensive Security · BSc Computer Science @ Wits\nCerts: eJPT | ICCA | ISC2 CC\nGoal: CPTS → Red Team Operator',
};

export const TerminalModal: React.FC<TerminalModalProps> = ({ onClose, onRequestAuth }) => {
  const { home } = useData();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TerminalLine[]>([]);
  const [bootSequence, setBootSequence] = useState(true);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Boot Sequence Effect
  useEffect(() => {
    const bootLines = [
      'Initializing kernel...',
      'Loading modules... [OK]',
      'Mounting file system... [OK]',
      'Establishing secure connection... [OK]',
      'Bypassing firewall... [SUCCESS]',
      'Welcome to RYX-OS v2.0 (Red Team Edition)',
      'Type "help" for available commands.'
    ];

    let delay = 0;
    bootLines.forEach((line, index) => {
        delay += Math.random() * 300 + 100;
        setTimeout(() => {
            setHistory(prev => [...prev, { type: 'output', content: line }]);
            if (index === bootLines.length - 1) {
                setBootSequence(false);
            }
        }, delay);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (!bootSequence) {
        inputRef.current?.focus();
    }
  }, [history, bootSequence]);

  const handleCommand = (cmd: string) => {
    const rawCmd = cmd.trim();
    const args = rawCmd.split(' ');
    const command = args[0].toLowerCase();
    
    const newHistory = [...history, { type: 'input', content: `root@kali:~$ ${rawCmd}` } as TerminalLine];

    switch (command) {
      case 'help':
        // Hiding 'su' and 'admin' from this list
        newHistory.push({ type: 'output', content: 'Available commands:' });
        newHistory.push({ type: 'output', content: '  ls        List directory contents' });
        newHistory.push({ type: 'output', content: '  cat [file] Display file contents' });
        newHistory.push({ type: 'output', content: '  whoami    Print effective userid' });
        newHistory.push({ type: 'output', content: '  date      Print system date and time' });
        newHistory.push({ type: 'output', content: '  uname     Print system information' });
        newHistory.push({ type: 'output', content: '  clear     Clear the terminal screen' });
        newHistory.push({ type: 'output', content: '  exit      Close the terminal session' });
        break;
      
      case 'ls':
        const files = Object.keys(FILE_SYSTEM).join('  ');
        newHistory.push({ type: 'output', content: files });
        break;

      case 'cat':
        if (args[1]) {
            if (FILE_SYSTEM[args[1]]) {
                newHistory.push({ type: 'output', content: FILE_SYSTEM[args[1]].replace('{email}', home.emailAddress || '') });
            } else {
                newHistory.push({ type: 'error', content: `cat: ${args[1]}: No such file or directory` });
            }
        } else {
            newHistory.push({ type: 'error', content: 'usage: cat [file]' });
        }
        break;

      case 'whoami':
        newHistory.push({ type: 'output', content: 'root' });
        break;

      case 'date':
        newHistory.push({ type: 'output', content: new Date().toString() });
        break;
      
      case 'uname':
        newHistory.push({ type: 'output', content: 'Linux ryx-server 5.10.0-kali7-amd64 #1 SMP Debian 5.10.28-1kali1 x86_64 GNU/Linux' });
        break;

      case 'clear':
        setHistory([]);
        setInput('');
        return;
        
      case 'sudo':
        newHistory.push({ type: 'output', content: 'user is not in the sudoers file. This incident will be reported.' });
        break;

      // Hidden Commands (Easter Eggs)
      case 'su':
      case 'admin':
      case 'login':
        newHistory.push({ type: 'success', content: 'INITIATING HANDSHAKE...' });
        newHistory.push({ type: 'success', content: 'ACCESS GRANTED. REDIRECTING...' });
        setHistory(newHistory);
        setInput('');
        setTimeout(() => {
            onRequestAuth();
        }, 1000);
        return;

      case 'matrix':
        newHistory.push({ type: 'output', content: 'Follow the white rabbit...' });
        break;

      case 'exit':
        onClose();
        return;

      case '':
        break;

      default:
        newHistory.push({ type: 'error', content: `bash: ${command}: command not found` });
    }

    setHistory(newHistory);
    setInput('');
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono">
      <div className="w-full max-w-4xl bg-[#0c0c0c] rounded-lg shadow-[0_0_50px_rgba(220,38,38,0.2)] border border-red-900/30 overflow-hidden flex flex-col h-[600px] relative">
        
        {/* CRT Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none z-10 opacity-5" 
             style={{ background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }}>
        </div>

        {/* Terminal Header */}
        <div className="bg-[#1a0505] px-4 py-2 flex justify-between items-center border-b border-red-900/30 select-none">
          <div className="flex gap-2 items-center">
             <ShieldAlert size={14} className="text-red-500 animate-pulse" />
             <span className="text-red-500 text-xs font-bold tracking-widest uppercase">Root Terminal Access // Kali Linux</span>
          </div>
          <div className="flex gap-3">
             <div className="cursor-pointer hover:text-red-400 text-red-900 transition-colors"><Minimize size={14} /></div>
             <div className="cursor-pointer hover:text-red-400 text-red-900 transition-colors"><Maximize size={14} /></div>
             <div className="cursor-pointer hover:text-red-500 text-red-900 transition-colors" onClick={onClose}><X size={14} /></div>
          </div>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 p-4 overflow-y-auto text-red-500/90 text-sm selection:bg-red-900/50 selection:text-white" onClick={() => !bootSequence && inputRef.current?.focus()}>
          {history.map((line, idx) => (
            <div key={idx} className={`mb-1 break-words ${
              line.type === 'error' ? 'text-red-400 font-bold' : 
              line.type === 'input' ? 'text-white/90' : 
              line.type === 'success' ? 'text-green-500 font-bold' : 'text-red-500'
            }`}>
              {line.content}
            </div>
          ))}

          {!bootSequence && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-red-600 font-bold">root@kali</span>
              <span className="text-white">:</span>
              <span className="text-blue-500 font-bold">~</span>
              <span className="text-white">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCommand(input);
                }}
                className="bg-transparent border-none outline-none text-white flex-1 font-mono caret-red-500"
                autoComplete="off"
                spellCheck="false"
                autoFocus
              />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
};
