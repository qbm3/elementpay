// Edit the page's repeating content here. Images live in assets/img.
// In uses, `at` picks which part of the photo a phone screen shows: 0% is the left edge, 100% the right.
window.CONTENT = {
  panels: [
    { title: 'No Internet, No Problem', color: '#1e1b4b', cta: 'Accept Offline', art: 'assets/img/phone.webp', width: 204,
      text: 'Accept USSD payments and get paid instantly in stablecoins, with every transaction visible on your dashboard.' },
    { title: 'Simplified Payouts & Collections', color: '#4338ca', cta: 'Simplify Payments', art: 'assets/img/pos.webp', width: 236,
      text: 'Move money to teams, vendors, or partners without the usual stress. Our platform automates large-volume payouts and collections, tracks every transaction in real time, and eliminates manual reconciliation.' },
    { title: 'Instant On/Off Ramping', color: '#6366f1', cta: 'Start Ramping', art: 'assets/img/ramp.webp', width: 300,
      text: 'Move between stablecoins and local currency in moments, with settlement you can follow from start to finish.' },
    { title: 'Developer APIs Built for Africa', color: '#818cf8', cta: 'Start Building', art: 'assets/img/api.webp', width: 300,
      text: 'One platform designed for speed, scale, and the way money actually flows across the continent.' }
  ],
  uses: [
    { tab: 'Agriculture', title: 'Agribusiness & Farmer Services', photo: 'assets/img/agriculture.webp',
      text: 'Power agriculture with instant, reliable payments. Pay farmers or buy crops instantly via USSD, no internet needed and seamlessly enable crop insurance payouts in stablecoins for fast, transparent settlements.' },
    { tab: 'Payroll', title: 'Payroll & Contractor Payouts', photo: 'assets/img/payroll.webp', at: '42%',
      text: 'Pay teams and contractors across borders in one run, and let each person receive money the way they already do.' },
    { tab: 'E-commerce', title: 'E-commerce & Online Stores', photo: 'assets/img/ecommerce.webp', at: '60%',
      text: 'Accept stablecoin payments at checkout through familiar flows, and settle without waiting on the banks.' },
    { tab: 'Digital Economies', title: 'Digital Economies & Creators', photo: 'assets/img/digital.webp', at: '14%',
      text: 'Give creators, gamers and freelancers a fast way to earn, spend and cash out wherever they are.' }
  ],
  countries: [
    ['Kenya - KES', 'ke'], ['Nigeria - NGN', 'ng'], ['South Africa - ZAR', 'za'], ['Uganda - UGX', 'ug'], ['Ghana - GHC', 'gh']
  ],
  voices: [
    { photo: 'assets/img/client-2.webp', company: 'TicketDaddy', name: 'Gavin Ngabonziza', role: 'CEO',
      quote: 'With ElementPay, we accept stablecoin payments for tickets without confusing buyers. Customers pay through familiar flows, while we settle directly in stablecoins.' },
    { photo: 'assets/img/client-3.webp', company: '', name: '', role: '',
      quote: 'ElementPay has transformed how we run our decentralized agriculture operations. Instant USSD payments and clear transactions make our workflow faster and far simpler.' }
  ],
  extraFace: { photo: 'assets/img/client-1.webp' },
  team: [
    { name: 'Joseph', full: 'Joseph Thuku', role: 'CEO/FOUNDER', photo: 'assets/img/joseph.webp', large: 'assets/img/joseph-large.webp', links: ['In', 'X', 'Git'] },
    { name: 'Aly', photo: 'assets/img/aly.webp', large: 'assets/img/aly-large.webp', links: ['In', 'X', 'Git'] },
    { name: 'Bivvon', role: 'HEAD OF OPERATIONS', photo: 'assets/img/bivvon.webp', large: 'assets/img/bivvon-large.webp', links: ['In'] },
    { name: 'Patrick', photo: 'assets/img/patrick.webp', large: 'assets/img/patrick-large.webp', links: ['In'] },
    { name: 'Nelson', role: 'FRONTEND', photo: 'assets/img/nelson.webp', large: 'assets/img/nelson-large.webp', links: ['In', 'Git'] }
  ]
};
