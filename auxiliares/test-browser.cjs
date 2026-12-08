const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security', '--allow-file-access-from-files']
  });

  const page = await browser.newPage();

  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.error('BROWSER PAGE ERROR:', err));

  console.log('Navigating to local index.html...');
  await page.goto('file://' + path.resolve('dist/index.html'));

  console.log('Uploading WhatsApp image...');
  const fileInput = await page.$('#file');
  await fileInput.uploadFile('/home/antigravity/WhatsApp_Image_2026-11-24_at_09.23.29.jpeg');

  await page.waitForTimeout ? page.waitForTimeout(1000) : new Promise(r => setTimeout(r, 1000));

  let statusText = await page.$eval('#status', el => el.textContent);
  console.log('Status after file select:', statusText);

  let processDisabled = await page.$eval('#process', el => el.disabled);
  console.log('Process button disabled?', processDisabled);

  console.log('Clicking process button...');
  await page.click('#process');

  // Monitor progress for up to 60 seconds
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 1000));
    let currentStatus = await page.$eval('#status', el => el.textContent);
    let count = await page.$eval('#count', el => el.textContent);
    let busy = await page.$eval('#process', el => el.disabled);
    let parseNote = await page.$eval('#parseNote', el => el.textContent);
    let errBox = await page.$eval('#fileErrorBox', el => !el.classList.contains('hidden'));
    let errMsg = errBox ? await page.$eval('#fileErrorMessage', el => el.textContent) : '';
    console.log(`[${i}s] Status: "${currentStatus}" | Items: ${count} | Busy: ${busy} | Error: ${errMsg || 'none'}`);
    if (!busy && (parseInt(count) > 0 || errBox || i > 15)) {
      if (parseNote) console.log('ParseNote:', parseNote);
      if (parseInt(count) > 0) {
        console.log('SUCCESS! Items extracted in browser:');
        let rows = await page.$$eval('#rows tr', trs => trs.map(tr => Array.from(tr.children).map(td => td.innerText.replace(/\n+/g, ' ').trim())));
        rows.forEach((r, idx) => console.log(`  Row ${idx+1}:`, r));
        break;
      }
    }
  }

  await browser.close();
})();
