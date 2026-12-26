if (parent !== window) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button,a,[role="button"]');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    if (button.getAttribute('href') === '../../index.html') {
      event.preventDefault();
      parent.postMessage('home', '*');
      return;
    }
    const action = [button.id, button.getAttribute('onclick'), button.textContent.trim().slice(0,42)].join(' ');
    if (/tradeGoods|CurrencyExchange|buyCargo|sellCargo|purchase|sell |buy |exchange /i.test(action)) {
      parent.postMessage('bell', '*');
    } else if (/^start |^next |^go |advanceLeg|startGameExpedition|endyear|harvest|sailTo|startSimulation|waitInPort|depart|begin|continue|journey|next act|travel|commit|confirm|advance|arrive|crossing/i.test(action)) {
      parent.postMessage('action', '*');
    }
  }, true);
}
