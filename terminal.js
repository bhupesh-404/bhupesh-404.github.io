const terminal = document.querySelector             ('[data-terminal]');

if (terminal) {
  const form = terminal.querySelector                 ('form') ;
  const input = terminal.querySelector                  ('input') ;
  const output = terminal.querySelector             ('[data-output]') ;
  const screen = terminal.querySelector             ('[data-screen]') ;
  const links = Array.from(document.querySelectorAll                   ('[data-terminal-route]'));
  const routes = new Map(links.map(link => [link.dataset.terminalRoute, link]));
  const history           = [];
  let cursor = 0;
  let draft = '';

  function append(value        , className = '') {
    const row = document.createElement('p');
    row.className = className;
    row.textContent = value;
    output.append(row);
  }

  function navigate(id        ) {
    const link = routes.get(id);
    if (!link) return false;
    link.click();
    if (link.hash) {
      document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
    }
    return true;
  }

  function run(raw        ) {
    const command = raw.toLowerCase().trim().replace(/\s+/g, ' ');
    if (!command) return;

    history.push(raw);
    cursor = history.length;
    draft = '';
    if (command === 'clear') {
      output.replaceChildren();
      screen.scrollTop = 0;
      return;
    }

    append('$ ' + raw, 'terminal-echo');
    const project = command.startsWith('open ') ? command.slice(5).replaceAll(' ', '-') : '';
    if (project) {
      const target = project === 'blackbee-ai' ? 'blackbee' : project;
      if (!navigate(target)) append('Project not found. Try ls projects.');
    } else {
      switch (command) {
        case 'help':
          append('whoami · experience · ls projects · open <project> · resume · contact · clear');
          break;
        case 'whoami':
          append('Bhupesh Gnanasekar · Technical Lead at Fintechy');
          break;
        case 'experience':
        case 'cd /experience':
          append('Opening experience…');
          navigate('experience');
          break;
        case 'ls projects':
        case 'ls':
          append('paycore · blackbee · taxby · ap-engine');
          break;
        case 'projects':
        case 'cd /projects':
          append('Opening projects…');
          navigate('projects');
          break;
        case 'contact':
        case 'cd /contact':
          append('Opening contact…');
          navigate('contact');
          break;
        case 'resume':
          append('Opening résumé…');
          navigate('resume');
          break;
        default:
          append('Command not found. Try help.');
      }
    }
    while (output.children.length > 50) output.firstElementChild?.remove();
    screen.scrollTop = screen.scrollHeight;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const command = input.value.trim();
    input.value = '';
    run(command);
  });

  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if (!history.length) return;
    event.preventDefault();
    if (cursor === history.length && event.key === 'ArrowUp') draft = input.value;
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[cursor] ?? draft;
    input.setSelectionRange(input.value.length, input.value.length);
  });

  terminal.querySelectorAll                   ('button[data-command]').forEach(button => {
    button.addEventListener('click', () => {
      input.focus({ preventScroll: true });
      run(button.dataset.command ?? '');
    });
  });

  form.hidden = false;
  terminal.querySelector             ('[data-command-list]') .hidden = false;
}
