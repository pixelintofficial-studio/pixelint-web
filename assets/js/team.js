/* PIXELINT — Clan / Team Data & Interactions */
(function () {
  'use strict';

  var TEAM_MEMBERS = [
    {
      slug: 'srinidhi-gururajan',
      name: 'Srinidhi Gururajan',
      role: 'Frontend Developer · UX Designer',
      move: 'Turns a rough idea into a brand and a product people love to use.',
      skills: ['Leadership', 'Frontend', 'UX design'],
      initials: 'SG'
    },
    {
      slug: 'nithish-purushothaman',
      name: 'Nithish Purushothaman',
      role: 'UX Designer · Full-stack Developer',
      move: 'Designs the flow, then builds the whole stack behind it.',
      skills: ['UX design', 'Full-stack', 'Product'],
      initials: 'NP'
    },
    {
      slug: 'sadham',
      name: 'Sadham',
      role: 'Design Lead',
      move: 'Gives every brand a look you can spot from across the room.',
      skills: ['Brand identity', 'Visual design', 'UI'],
      initials: 'S'
    },
    {
      slug: 'thiru-pugal',
      name: 'Thiru Pugal',
      role: 'Marketing Lead',
      move: 'Finds the right audience and gives them a reason to choose you.',
      skills: ['Marketing strategy', 'Social media', 'Campaigns'],
      initials: 'TP'
    },
    {
      slug: 'jaishrinaath-kamalakannan',
      name: 'Jaishrinaath Kamalakannan',
      role: 'Digital Marketing Lead',
      move: 'Makes every ad budget work harder across Meta and Google.',
      skills: ['Paid ads', 'SEO', 'Analytics'],
      initials: 'JK'
    }
  ];

  window.PIXELINT_TEAM = TEAM_MEMBERS;

  function renderCard(member) {
    var skillsHtml = member.skills.map(function (s) {
      return '<li>' + s + '</li>';
    }).join('');

    return [
      '<article class="clan-card wipe" id="' + member.slug + '" data-slug="' + member.slug + '">',
      '  <div class="clan-photo-frame">',
      '    <div class="clan-photo-placeholder" aria-hidden="true">',
      '      <span class="clan-initials">' + member.initials + '</span>',
      '      <span class="clan-photo-tag">PHOTO</span>',
      '    </div>',
      '    <img class="clan-photo" src="assets/img/team/' + member.slug + '.webp" alt="' + member.name + ', ' + member.role + ' at PIXELINT" width="800" height="1000" loading="lazy" onerror="this.remove()">',
      '  </div>',
      '  <div class="clan-info">',
      '    <h3 class="display clan-name">' + member.name + '</h3>',
      '    <span class="clan-role">' + member.role + '</span>',
      '    <div class="clan-move">',
      '      <span class="move-label">Signature move:</span>',
      '      <p>' + member.move + '</p>',
      '    </div>',
      '    <ul class="tags">' + skillsHtml + '</ul>',
      '  </div>',
      '</article>'
    ].join('\n');
  }

  function initTeamPage() {
    var gridContainer = document.getElementById('team-grid');
    if (gridContainer) {
      gridContainer.innerHTML = TEAM_MEMBERS.map(renderCard).join('\n');
    }

    // Notify reveal system about newly injected cards
    if (typeof window.PIXELINT_OBSERVE_TARGETS === 'function') {
      window.PIXELINT_OBSERVE_TARGETS();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeamPage);
  } else {
    initTeamPage();
  }
})();
