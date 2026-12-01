//shared header as a web component so it works for the new angular setup and for the old php setup.

const template = document.createElement('template');
template.innerHTML = `
<style> 
:host { display: block; }

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md, 1rem);
  padding: var(--space-sm, 0.5rem) var(--space-md, 1rem);
  background: var(--color-surface, #151b2e);
  color: var(--color-text, #e8ecf8);
  font-family: var(--font, system-ui, sans-serif);
  border-bottom: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
}

.left {
  display: flex;
  align-items: center;
  gap: calc(var(--space-md, 1rem) * 2);
}


nav {
  display: flex;
  gap: var(--space-md, 1rem);
}

nav a {
  color: inherit;
  text-decoration: none;
  opacity: 0.8;
}

nav a:hover {
  opacity: 1;
}

.user-area {
  display: flex;
  align-items: center;
  gap: var(--space-md, 1rem);
}

button {
  background: var(--color-primary, #6c8cff);
  color: #fff;
  border: 0;
  border-radius: var(--radius, 8px);
  padding: var(--space-sm, 0.5rem) var(--space-md, 1rem);
  cursor: pointer;
}

button:focus-visible,
nav a:focus-visible {
  outline: 2px solid var(--color-primary, #6c8cff);
  outline-offset: 2px;
}
.logo {
  color: inherit;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.1rem;
  letter-spacing: 0.02em;
}

.logo:focus-visible {
  outline: 2px solid var(--color-primary, #6c8cff);
  outline-offset: 2px;
}
</style>        
<header>
  <div class="left">
    <a class="logo" href="/">Enceladus</a>
    <nav>
      <a href="/bookings">My bookings</a>
      <a href="/hotels">Hotels</a>
      <a href="/invoices">Invoices</a>
    </nav>
  </div>
  <div class="user-area">
    <span class="user"></span>
    <button type="button">Log out</button>
  </div>
</header>
`;

class EnceladusHeader extends HTMLElement {
    static observedAttributes = ['user-name'];

    constructor() {
        super();
        this.attachShadow({ mode: 'open' }).appendChild(template.content.cloneNode(true));
    }

    connectedCallback() {
        this.shadowRoot.querySelector('button').addEventListener('click', this.handleLogout);
        this.shadowRoot.addEventListener('click', this.handleLinkClick);
        this.render();
    }

    disconnectedCallback() {
        this.shadowRoot.querySelector('button').removeEventListener('click', this.handleLogout);
        this.shadowRoot.removeEventListener('click', this.handleLinkClick);
    }

    attributeChangedCallback() {
        this.render();
    }

    // This logout on the header doesn't log anyone out, just telling the app that the button was clicked, shell owns the session.
    handleLogout = () => {
        this.dispatchEvent(new CustomEvent('logout', { bubbles: true, composed: true }));
    };

    render() {
        this.shadowRoot.querySelector('.user').textContent = this.getAttribute('user-name') ?? '';
    }
    // shell to handle navigation with the router, so the page doesnt reload on link clicks
    handleLinkClick = (event) => {
        const link = event.target.closest('a');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;

        const navigateEvent = new CustomEvent('navigate', {
            detail: { path: link.getAttribute('href') },
            bubbles: true,
            composed: true,
            cancelable: true,
        });

        if (!this.dispatchEvent(navigateEvent)) {
            event.preventDefault();
        }
    };
}

if (!customElements.get('enceladus-header')) {
    customElements.define('enceladus-header', EnceladusHeader);
}
