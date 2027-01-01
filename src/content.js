// Text labels are shared by the 3D cards, keyboard navigation and the reading view.
export const stages = ['Legal reforms', 'Courtroom dynamics', 'Household impact', 'Societal costs']
export const topics = [
  {
    label:'No-fault divorce', icon:'court', tier:0,
    sub:'California, 1969', tag:'1969', heading:'No-fault divorce',
    body:'California’s 1969 Family Law Act let spouses end a marriage without proving wrongdoing. The brief starts its timeline with reform proposals in 1947 and follows the change through the 1970 Uniform Marriage and Divorce Act.',
    link:'https://ajud.assembly.ca.gov/sites/ajud.assembly.ca.gov/files/reports/1197%20divorcereform97.pdf#page=5',
    source:'California Assembly · Divorce reform',
    then:'The brief asks how the ability to leave a marriage changes each spouse’s position at the negotiating table.'
  },
  {
    label:'Child support', icon:'document', tier:0,
    sub:'Title IV-D, 1975', tag:'1975', heading:'Federal child support',
    body:'In 1975, Congress added Title IV-D to the Social Security Act. It set up a federal and state system to establish and enforce child support. Later changes introduced state guidelines and expanded income withholding.',
    link:'https://www.govinfo.gov/content/pkg/GPO-CPRT-106WPRT61710/html/GPO-CPRT-106WPRT61710-2-9.htm',
    source:'U.S. House · Child support enforcement',
    then:'The brief links enforcement rules to what parents expect to pay or receive after a separation.'
  },
  {
    label:'Custody rules', icon:'family', tier:0,
    sub:'Garska v. McCoy, 1981',tag:'1981',heading:'Who provides daily care?',
    body:'In Garska v. McCoy, West Virginia’s highest court favored a fit primary caregiver in custody decisions involving very young children. The court looked at who had been doing the day-to-day work of raising the child.',
    link:'https://www.courtswv.gov/sites/default/pubfilesmnt/2023-11/20323.pdf#page=6',
    source:'West Virginia Supreme Court · Custody opinion',
    then:'The diagram uses one state’s 1981 ruling to illustrate how a custody rule might influence parents’ expectations elsewhere.'
  },
  {
    label:'Bargaining',icon:'scales',tier:1,
    sub:'Settlement terms', tag:'01',heading:'Bargaining before trial',
    body:'If both parents expect a judge to award one parent most of the time with a child, that expectation can shape the agreement they reach on their own. The brief describes this as bargaining in the shadow of the law.',
    then:'The terms parents agree to can determine where children live and which expenses each parent carries.'
  },
  {
    label:'Court procedure',icon:'gavel',tier:1,
    sub:'Litigation costs', tag:'02',heading:'The cost of a dispute',
    body:'The brief considers what happens when one or both parents navigate a case without a lawyer. A dispute over parenting time may also involve arguments about support, missed payments and how a court will collect them.',
    then:'The brief argues that the time and money spent on a dispute can leave less for each new household.'
  },
  {
    label:'Household strain',icon:'home',tier:2,
    sub:'Two households',tag:'03',heading:'One budget, two homes',
    body:'A second rent payment, two sets of utility bills and trips between homes can stretch a family’s income. The diagram connects those expenses to longer working hours, moves to less expensive neighborhoods and greater distances between parents.',
    then:'The next question is how changes in housing, income and time with parents might affect children over the years.'
  },
  {
    label:'Societal costs',icon:'people',tier:3,
    sub:'Long-term outcomes',tag:'04',heading:'What children carry forward',
    body:'The brief connects family separation with later income, health, early parenthood and contact with the justice system. It also assigns a share of child poverty and public spending to family fragmentation.',
    then:'The diagram presents a causal argument. Its single page does not include the studies or methods needed to separate the effects of divorce from other circumstances families face.'
  }
]
export const ties = [[0,3],[1,3],[1,4],[2,4],[3,5],[4,5],[5,6]]
export const figures=[
  {value:'~33%',title:'Children affected',icon:'family',text:'The brief estimates that about one in three U.S. children experience a parental divorce.',note:'The figure below 2% for the period before 1950 counts children in single-parent homes. A living arrangement at one point in time and exposure to divorce over childhood measure different things.'},
  {value:'70–90%',title:'Self-represented cases',icon:'scales',text:'The brief reports that at least one party lacks a lawyer in 70–90% of domestic relations filings. Courts often call a person who represents themselves a pro se litigant.',note:'The diagram does not identify the courts, filing years or types of cases behind this range.'},
  {value:'$112B+',title:'Annual taxpayer cost',icon:'court',text:'The brief attributes more than $112 billion in annual U.S. public spending to family fragmentation.',note:'The page does not give a year for the dollar estimate, itemize the programs or explain how the calculation accounts for other causes of spending.'},
  {value:'36.1%',title:'Child poverty share',icon:'people',text:'The brief attributes 36.1% of U.S. childhood poverty to family fragmentation.',note:'This figure describes the share the brief assigns to one cause. It is different from the percentage of children living in poverty. The calculation is absent from the diagram.'}
]

const paths={
  court:'M3 9h18M2 7 12 2l10 5M5 11v7m4.7-7v7m4.6-7v7m4.7-7v7M3 19h18M2 22h20',
  document:'M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8l-6-6Zm0 1v5h5M8 12h8M8 16h5',
  family:'M9.5 20v-1.6c0-1.3 1.1-2.4 2.5-2.4s2.5 1.1 2.5 2.4V20M2 20v-5.6C2 12.5 3.6 11 5.5 11H7m10 0h1.5c1.9 0 3.5 1.5 3.5 3.4V20M9 6a2.6 2.6 0 1 1-5.2 0A2.6 2.6 0 1 1 9 6Zm11 0a2.6 2.6 0 1 1-5.2 0A2.6 2.6 0 1 1 20 6Zm-6 5.8a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  people:'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21v-2c0-3 2-5 5-5h6c3 0 5 2 5 5v2m-1-17a4 4 0 0 1 0 7m4 10v-2c0-2.3-.7-3.9-2.8-4.6',
  scales:'M12 2v19m-4 0h8M3 6l9-1 9 1M5.5 6l-4 9a5.2 5.2 0 0 0 8 0l-4-9ZM2 15h7m9.5-9-4 9a5.2 5.2 0 0 0 8 0l-4-9ZM15 15h7',
  gavel:'m5 12 7-7 5 5-7 7zM10.4 3.4 12 2l7.9 7.9-1.5 1.5M3.4 10.4 2 12l7.9 7.9 1.4-1.5m3-5.5 7.5 7.5M2 22h11',
  home:'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
  right:'M3 12h17m-7-7 7 7-7 7',left:'M21 12H4m7-7-7 7 7 7',up:'M12 21V4m-7 7 7-7 7 7',down:'M12 3v18m-7-7 7 7 7-7',
  arrow:'M5 19 19 5M6 5h13v13',chevron:'m6 9 6 6 6-6',
  play:'M6.5 3.5 20 12 6.5 20.5Z',pause:'M7 5v14m10-14v14',restart:'M3.7 6.8V2m0 4.8h5M4 7a9.1 9.1 0 1 1-1 7',
  close:'M5 5l14 14M19 5 5 19',menu:'M2 8h20M2 16h20',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',layers:'M2 7 12 2l10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  flow:'M3 3h6v6H3zM15 15h6v6h-6zM9 6h7a2 2 0 0 1 2 2v7M6 9v7a2 2 0 0 0 2 2h7'
}
export const drawPath=(name)=>paths[name]
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?3.3:1.7}" stroke-linecap="${name==='pause'?'butt':'round'}" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
