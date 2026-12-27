(function (window, document) {
  'use strict';

  var app = window.BlankLanding = window.BlankLanding || {};

  class Navigation {
    constructor(header) {
      this.header = header;
      this.toggle = header && header.querySelector('.header__toggle');
      this.navigation = header && header.querySelector('#main-navigation');
      this.isOpen = false;

      if (!this.toggle || !this.navigation) return;

      this.handleToggle = () => this.setOpen(!this.isOpen);
      this.handleNavigate = (event) => {
        var link = event.target.closest('a');
        if (link && link.matches('.header__link, .header__metrics, .header__brand')) {
          this.close();
        }
      };
      this.handleKeydown = (event) => {
        if (event.key === 'Escape' && this.isOpen) {
          event.preventDefault();
          this.close(true);
        }
      };
      this.handleResize = () => {
        if (window.innerWidth > 900) this.close();
      };

      this.toggle.addEventListener('click', this.handleToggle);
      this.header.addEventListener('click', this.handleNavigate);
      document.addEventListener('keydown', this.handleKeydown);
      window.addEventListener('resize', this.handleResize);
      this.toggle.setAttribute('aria-controls', this.navigation.id);
      this.setOpen(false);
    }

    setOpen(open) {
      if (!this.toggle || !this.navigation) return;

      this.isOpen = Boolean(open && window.innerWidth <= 900);
      this.toggle.classList.toggle('header__toggle--open', this.isOpen);
      this.navigation.classList.toggle('header__navigation--open', this.isOpen);
      this.toggle.setAttribute('aria-expanded', String(this.isOpen));
      this.toggle.setAttribute('aria-label', this.isOpen ? 'Close navigation' : 'Open navigation');
    }

    close(restoreFocus) {
      var wasOpen = this.isOpen;
      this.setOpen(false);
      if (restoreFocus && wasOpen && this.toggle) this.toggle.focus();
    }

    destroy() {
      this.close();
      if (!this.toggle || !this.navigation) return;
      this.toggle.removeEventListener('click', this.handleToggle);
      this.header.removeEventListener('click', this.handleNavigate);
      document.removeEventListener('keydown', this.handleKeydown);
      window.removeEventListener('resize', this.handleResize);
    }
  }

  app.Navigation = Navigation;
})(window, document);
