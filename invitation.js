    const root = document.documentElement;
    const envelope = document.querySelector('#svd-env');
    const speaker = document.querySelector('#svd-speaker');
    const music = document.querySelector('#music');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const sparks = envelope.querySelector('.e2-sparks');

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    for (let index = 0; index < 40; index++) {
      const spark = document.createElement('i');
      const angle = index * 2.4;
      const distance = 14 + (index * 17) % 43;
      spark.className = index < 6 ? 'e2-spark e2-spark--idle' : 'e2-spark';
      spark.style.setProperty('--dx', (Math.cos(angle) * distance).toFixed(1) + 'vmin');
      spark.style.setProperty('--dy', (Math.sin(angle) * distance * 0.75).toFixed(1) + 'vmin');
      spark.style.setProperty('--s', 4 + (index * 7) % 9 + 'px');
      spark.style.setProperty('--d', (index * 53) % 500 + 'ms');
      spark.style.setProperty('--i', index);
      sparks.append(spark);
    }

    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(section => revealObserver.observe(section));

    function updateSpeaker() {
      const playing = !music.paused && !music.error;
      speaker.classList.toggle('playing', playing);
      speaker.classList.toggle('muted', !playing);
      speaker.setAttribute('aria-pressed', String(playing));
    }

    function playMusic() {
      music.play().catch(updateSpeaker);
    }

    for (const event of ['playing', 'pause', 'error']) {
      music.addEventListener(event, updateSpeaker);
    }
    speaker.addEventListener('click', () => {
      if (music.paused) playMusic();
      else music.pause();
    });

    function openEnvelope() {
      if (envelope.classList.contains('opened')) return;
      envelope.classList.add('opened');
      envelope.tabIndex = -1;
      document.querySelector('.loader').hidden = true;
      playMusic();

      const revealPage = () => {
        root.classList.remove('svd-env-closed');
        root.classList.add('svd-env-reveal');
      };
      const finish = () => {
        root.classList.remove('svd-env-open', 'svd-env-closed', 'svd-env-reveal');
        envelope.hidden = true;
        speaker.hidden = false;
        speaker.classList.add('is-active');
        if (document.activeElement === envelope) {
          const heading = document.querySelector('h1');
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      };

      if (reduceMotion.matches) finish();
      else {
        setTimeout(revealPage, 600);
        setTimeout(finish, 4400);
      }
    }

    envelope.addEventListener('click', openEnvelope);
    envelope.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openEnvelope();
      }
    });

    function loadMap() {
      const mapElement = document.querySelector('#map');
      const api = document.createElement('script');
      api.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=';
      api.addEventListener('load', () => window.ymaps?.ready(() => {
        const coordinates = [43.45937494913308, 43.58862150961975];
        const fallback = mapElement.firstElementChild;
        try {
          const map = new ymaps.Map(mapElement, {
            center: coordinates,
            zoom: 15,
            controls: ['zoomControl']
          });
          map.behaviors.disable('scrollZoom');
          map.geoObjects.add(new ymaps.Placemark(coordinates, {
            balloonContent: 'Сбор гостей 16:00',
            hintContent: 'Ресторан «Панорама»'
          }));
          fallback.remove();
        } catch {
          mapElement.replaceChildren(fallback);
        }
      }));
      document.head.append(api);
    }

    const mapObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadMap();
    }, { rootMargin: '350px' });
    mapObserver.observe(document.querySelector('#map'));
