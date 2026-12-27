(function (window, document) {
  'use strict';

  var app = window.BlankLanding = window.BlankLanding || {};

  function initialize() {
    if (app.initialized) return;
    app.navigation = new app.Navigation(document.querySelector('.header'));
    app.contactDialog = new app.ContactDialog(document.querySelector('#contact-dialog'));

    app.openDialog = function (type, trigger) {
      app.navigation.close();
      return app.contactDialog.open(type, trigger);
    };

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-dialog]');
      if (!trigger) return;
      if (app.openDialog(trigger.dataset.dialog, trigger)) event.preventDefault();
    });

    app.initialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})(window, document);
