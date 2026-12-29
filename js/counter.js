(function () {
  'use strict';

  let intervalId = null;

  function computeElapsed(startDate, nowDate) {
    if (nowDate < startDate) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = nowDate.getFullYear() - startDate.getFullYear();
    let months = nowDate.getMonth() - startDate.getMonth();
    let days = nowDate.getDate() - startDate.getDate();

    let hours = nowDate.getHours() - startDate.getHours();
    let minutes = nowDate.getMinutes() - startDate.getMinutes();
    let seconds = nowDate.getSeconds() - startDate.getSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes -= 1;
    }
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    let cursorYear = nowDate.getFullYear();
    let cursorMonth = nowDate.getMonth();
    while (days < 0) {
      // Borrow exact days of the preceding calendar month (handles Feb 28/29 for the 30th!)
      const prevMonthDays = new Date(cursorYear, cursorMonth, 0).getDate();
      days += prevMonthDays;
      months -= 1;
      cursorMonth -= 1;
      if (cursorMonth < 0) {
        cursorMonth = 11;
        cursorYear -= 1;
      }
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function init() {
    const yearsEl = document.getElementById('count-years');
    const monthsEl = document.getElementById('count-months');
    const daysEl = document.getElementById('count-days');
    const clockEl = document.getElementById('count-live-clock');
    const labels = {
      years: document.getElementById('label-years'),
      months: document.getElementById('label-months'),
      days: document.getElementById('label-days')
    };

    if (!yearsEl || !monthsEl || !daysEl) return;

    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }

    const startCfg = (window.PRABHA_CONFIG && window.PRABHA_CONFIG.relationshipStart) || {
      year: 2022,
      month: 8,
      day: 30
    };
    const startDate = new Date(startCfg.year, startCfg.month, startCfg.day, 0, 0, 0);

    function render() {
      if (!document.body.contains(yearsEl)) {
        clearInterval(intervalId);
        intervalId = null;
        return;
      }

      const elapsed = computeElapsed(startDate, new Date());
      yearsEl.textContent = String(elapsed.years);
      monthsEl.textContent = String(elapsed.months);
      daysEl.textContent = String(elapsed.days);

      if (labels.years) labels.years.textContent = elapsed.years === 1 ? 'Year' : 'Years';
      if (labels.months) labels.months.textContent = elapsed.months === 1 ? 'Month' : 'Months';
      if (labels.days) labels.days.textContent = elapsed.days === 1 ? 'Day' : 'Days';

      if (clockEl) {
        clockEl.textContent = `${pad(elapsed.hours)} hrs · ${pad(elapsed.minutes)} min · ${pad(elapsed.seconds)} sec`;
      }
    }

    render();
    intervalId = setInterval(render, 1000);
  }

  window.PrabhaCounter = { init };
})();
