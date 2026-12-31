import type { FAQItem } from '@/components/ui/AccordionItem';

export const FAQ_TOPICS: { name: string; items: FAQItem[] }[] = [
  {
    name: 'The basics',
    items: [
      {
        question: 'What is Neverland?',
        answer:
          'A decentralized, non-custodial lending protocol. Suppliers earn interest, borrowers take loans against their collateral, and DUST lockers vote and share in revenue. You use it straight from your own wallet.',
      },
      {
        question: 'Which assets can I supply and borrow?',
        answer:
          'You can borrow WMON, hMON, WBTC, cbBTC, WETH, AUSD, USDC, USDT0 and XAUt0. sMON, shMON, gMON and earnAUSD can be supplied and used as collateral, but not borrowed.',
      },
      {
        question: 'Is there more than one market?',
        answer:
          'Yes. Next to the main market there are isolated ones, each with its own pool and oracle. A position in one is completely separate from a position in another.',
      },
      {
        question: 'How do I withdraw?',
        answer:
          'From your dashboard, at any time, as long as the pool has enough unborrowed liquidity and the withdrawal would not put your own loan at risk.',
      },
    ],
  },
  {
    name: 'Borrowing',
    items: [
      {
        question: 'Why borrow instead of selling?',
        answer:
          'Selling closes your position, so you miss out if the price rises. Borrowing gives you cash to use while you keep the asset.',
      },
      {
        question: 'When do I have to pay it back?',
        answer:
          'There is no fixed date. Interest keeps adding up though, which slowly lowers your Health Factor, so keep an eye on it.',
      },
      {
        question: 'What is a Health Factor?',
        answer:
          'Your collateral at its liquidation threshold, divided by what you owe. Supply $10,000 of WETH with a 75% threshold, borrow $6,000, and it is 1.25. Below 1, part of your loan can be liquidated.',
      },
      {
        question: 'How do I avoid liquidation?',
        answer:
          'Borrow less than the maximum, repay some of the loan or add collateral. Staying above 2, for example, leaves more room for the price to move.',
      },
    ],
  },
  {
    name: 'Rewards',
    items: [
      {
        question: 'How do I earn DUST?',
        answer:
          'Supplying and borrowing both accrue it. Claim into a lock of about a year or more and you keep all of it. Shorter locks cost up to 40%, and taking it unlocked costs 50%.',
      },
      {
        question: 'What is veDUST?',
        answer:
          'DUST you have locked, held as a collectible NFT with a character on it. It carries your voting power and your share of revenue, and you can trade it.',
      },
      {
        question: 'What is a self-repaying loan?',
        answer:
          'Instead of claiming your revenue share, you send it to your own loan. Your debt goes down automatically.',
      },
      {
        question: 'What are Pearls and Tides?',
        answer:
          'Pearls are your points on the leaderboard, for supplying, borrowing, holding veDUST and providing liquidity. A Tide runs from one full moon to the next, and 100 winners are drawn when it ends.',
      },
    ],
  },
  {
    name: 'Safety',
    items: [
      {
        question: 'What are the risks?',
        answer:
          'Smart contract bugs, wrong prices from an oracle, collateral that falls quickly and trouble on the network itself. Audits and monitoring lower these risks. They do not remove them.',
      },
      {
        question: 'Has it been audited?',
        answer:
          'Yes. The lending core comes from Aave V3 with our own changes, and those changes were audited too. Every report and what it covers is listed in the docs.',
      },
      {
        question: 'Can my funds be frozen?',
        answer:
          'Nobody can freeze or change an individual position. In an emergency a whole reserve or market can be paused, and withdrawals wait until it is lifted.',
      },
    ],
  },
];
