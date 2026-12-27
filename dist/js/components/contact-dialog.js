(function (window, document) {
  'use strict';

  var app = window.BlankLanding = window.BlankLanding || {};
  var titles = {
    early: 'Request Early Access',
    whitepaper: 'Request the Blank whitepaper',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions'
  };

  class ContactDialog {
    constructor(dialog) {
      this.dialog = dialog;
      this.isOpen = false;
      this.scrollLocked = false;
      if (!dialog) return;

      this.title = dialog.querySelector('#dialog-title');
      this.description = dialog.querySelector('#contact-description');
      this.form = dialog.querySelector('#contact-form');
      this.email = dialog.querySelector('#contact-email');
      this.emailField = dialog.querySelector('[data-email-field]');
      this.status = dialog.querySelector('#contact-status');
      this.closeButton = dialog.querySelector('[data-dialog-close]');

      if (!this.title || !this.description || !this.form || !this.email || !this.emailField || !this.status || !this.closeButton) return;
      this.ready = true;

      this.handleClose = () => this.close();
      this.handleCancel = (event) => {
        event.preventDefault();
        this.close();
      };
      this.handleNativeClose = () => {
        if (!this.dialog.open) this.restorePage();
      };
      this.handleBackdrop = (event) => {
        if (event.target !== this.dialog) return;
        var bounds = this.dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          this.close();
        }
      };
      this.handleOutside = (event) => {
        if (this.isOpen && this.fallback && !this.dialog.contains(event.target) && event.target !== this.trigger) {
          this.close();
        }
      };
      this.handleKeydown = (event) => {
        if (!this.isOpen) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          this.close();
        } else if (event.key === 'Tab' && this.fallback) {
          this.trapFocus(event);
        }
      };
      this.handleSubmit = (event) => this.submit(event);
      this.handleInput = () => {
        this.email.removeAttribute('aria-invalid');
        this.status.hidden = true;
        this.status.textContent = '';
      };

      this.closeButton.addEventListener('click', this.handleClose);
      this.dialog.addEventListener('cancel', this.handleCancel);
      this.dialog.addEventListener('close', this.handleNativeClose);
      this.dialog.addEventListener('click', this.handleBackdrop);
      this.form.addEventListener('submit', this.handleSubmit);
      this.email.addEventListener('input', this.handleInput);
      document.addEventListener('keydown', this.handleKeydown);
      document.addEventListener('click', this.handleOutside);
    }

    open(type, trigger) {
      if (!this.ready || !Object.prototype.hasOwnProperty.call(titles, type)) return false;

      this.type = type;
      this.trigger = trigger instanceof window.HTMLElement ? trigger : document.activeElement;
      this.title.textContent = titles[type];
      this.form.reset();
      this.email.value = '';
      this.email.removeAttribute('aria-invalid');
      this.status.hidden = true;
      this.status.textContent = '';

      var request = type === 'early' || type === 'whitepaper';
      var needsEmail = type === 'early';
      this.form.hidden = !request;
      this.emailField.hidden = !needsEmail;
      this.email.disabled = !needsEmail;
      this.email.required = needsEmail;
      this.description.hidden = false;
      this.setDescription(request);

      if (!this.scrollLocked) {
        this.previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        this.scrollLocked = true;
      }

      if (!this.dialog.open) {
        this.fallback = typeof this.dialog.showModal !== 'function';
        if (this.fallback) {
          this.dialog.setAttribute('open', '');
          this.dialog.setAttribute('role', 'dialog');
          this.dialog.setAttribute('aria-modal', 'true');
          this.dialog.classList.add('contact-dialog--fallback');
        } else {
          this.dialog.showModal();
        }
      }
      this.isOpen = true;
      var focusTarget = needsEmail ? this.email : request ? this.form.querySelector('[type="submit"]') || this.closeButton : this.closeButton;
      focusTarget.focus({ preventScroll: true });
      return true;
    }

    setDescription(request) {
      var link = document.createElement('a');
      link.textContent = 'info@goblank.io';
      link.href = 'mailto:info@goblank.io';

      if (request) {
        this.description.replaceChildren('Send your request directly to ', link, '.');
      } else {
        link.href += '?subject=' + encodeURIComponent(titles[this.type]);
        var documentName = this.type === 'privacy' ? 'privacy policy' : 'terms and conditions';
        this.description.replaceChildren('Please contact ', link, ' for the current ' + documentName + '.');
      }
    }

    submit(event) {
      event.preventDefault();
      if (this.type !== 'early' && this.type !== 'whitepaper') return;

      var early = this.type === 'early';
      if (early) {
        this.email.value = this.email.value.trim();
        if (!this.email.checkValidity()) {
          this.email.setAttribute('aria-invalid', 'true');
          this.email.reportValidity();
          this.email.focus();
          return;
        }
      }

      this.email.removeAttribute('aria-invalid');
      var subject = early ? 'Blank early access request' : 'Blank whitepaper request';
      var request = early ? 'I would like to request early access.' : 'Please send me the Blank whitepaper.';
      var body = 'Hello Blank,\n\n' + request + (early ? '\nMy email: ' + this.email.value : '');
      var address = 'mailto:info@goblank.io?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      this.status.textContent = 'Your email app can now send the request. You can also write directly to info@goblank.io.';
      this.status.hidden = false;
      try {
        window.location.href = address;
      } catch (error) {
        this.status.textContent = 'Please send your request directly to info@goblank.io.';
      }
    }

    close() {
      if (!this.ready || !this.isOpen) return;
      if (typeof this.dialog.close === 'function') {
        this.dialog.close();
      } else {
        this.dialog.removeAttribute('open');
      }
      this.restorePage();
    }

    restorePage() {
      if (!this.isOpen && !this.scrollLocked) return;
      this.isOpen = false;
      this.dialog.classList.remove('contact-dialog--fallback');
      if (this.scrollLocked) {
        document.body.style.overflow = this.previousOverflow;
        this.scrollLocked = false;
      }
      var trigger = this.trigger;
      this.trigger = null;
      if (trigger instanceof window.HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    }

    trapFocus(event) {
      var selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      var focusable = Array.from(this.dialog.querySelectorAll(selector)).filter((node) => !node.closest('[hidden]') && node.getClientRects().length);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !this.dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !this.dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }

    destroy() {
      if (!this.ready) return;
      this.close();
      this.closeButton.removeEventListener('click', this.handleClose);
      this.dialog.removeEventListener('cancel', this.handleCancel);
      this.dialog.removeEventListener('close', this.handleNativeClose);
      this.dialog.removeEventListener('click', this.handleBackdrop);
      this.form.removeEventListener('submit', this.handleSubmit);
      this.email.removeEventListener('input', this.handleInput);
      document.removeEventListener('keydown', this.handleKeydown);
      document.removeEventListener('click', this.handleOutside);
    }
  }

  app.ContactDialog = ContactDialog;
})(window, document);
