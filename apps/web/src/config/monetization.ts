/**
 * Centralized monetization & contact configuration for Surya Panchang.
 * Replace the placeholder checkout/contact URLs below with your live
 * Razorpay Payment Links, Stripe / LemonSqueezy links, and branded email.
 */
export const MONETIZATION = {
  brandName: 'Surya Panchang',
  siteUrl: 'https://sabhishek78.github.io/surya-panchang',
  githubIssuesUrl: 'https://github.com/sabhishek78/surya-panchang/issues/new',
  pricing: {
    proIndiaAnnual: '₹299 / year',
    proGlobalAnnual: '$12 / year',
    templeIndiaAnnual: '₹3,500 / year',
    templeGlobalAnnual: '$149 / year',
    printableFamilyIndia: '₹149 one-time',
    printableFamilyGlobal: '$4.99 one-time',
    dakshinaIndia: '₹108',
    dakshinaGlobal: '$11',
  },
  // Replace with live Razorpay / Stripe / LemonSqueezy URLs when ready
  links: {
    proIndiaCheckout:
      'https://github.com/sabhishek78/surya-panchang/issues/new?title=Surya%20Pro%20Early%20Access%20(India)&body=I%20would%20like%20to%20join%20Surya%20Pro%20early%20access.',
    proGlobalCheckout:
      'https://github.com/sabhishek78/surya-panchang/issues/new?title=Surya%20Pro%20Early%20Access%20(Global)&body=I%20would%20like%20to%20join%20Surya%20Pro%20early%20access.',
    templeInquiry:
      'https://github.com/sabhishek78/surya-panchang/issues/new?title=Temple%20White-Label%20Panchang%20Inquiry&body=Temple%20Name%3A%0ACity%20%26%20Country%3A%0ATradition%20(Smarta%20%2F%20Vaishnava%20%2F%20Regional)%3A%0A',
    dakshina:
      'https://github.com/sabhishek78/surya-panchang/issues/new?title=Supporter%20%2F%20Dakshina%20Inquiry&body=Thank%20you%20for%20keeping%20Surya%20Panchang%20ad-free!',
  },
} as const;
