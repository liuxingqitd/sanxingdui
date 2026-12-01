const content = require('./content')
const { artifacts, navigation, timeline, mysteries } = content

const themeKey = 'sanxingdui-exhibition-theme'
const filters = [
  { id: 'all', label: '全部文物' },
  { id: 'bronze', label: '青铜器' },
  { id: 'gold', label: '黄金器' },
]

Page({
  data: {
    ...content,
    filters,
    dark: false,
    activeSection: '',
    activeYear: '1986',
    event: timeline.find(item => item.year === '1986'),
    activeFilter: 'all',
    visibleArtifacts: artifacts,
    openedQuestions: { [mysteries[0].id]: true },
    creditsOpen: false,
    detail: null,
    photo: null,
  },

  onLoad() {
    this.applyTheme(wx.getStorageSync(themeKey) === 'dark')
  },

  applyTheme(dark) {
    this.setData({ dark })
    wx.setNavigationBarColor({
      frontColor: dark ? '#ffffff' : '#000000',
      backgroundColor: dark ? '#17231e' : '#f3f0e7',
    })
  },

  toggleTheme() {
    const dark = !this.data.dark
    this.applyTheme(dark)
    wx.setStorageSync(themeKey, dark ? 'dark' : 'light')
  },

  scrollToSection({ currentTarget: { dataset: { section } } }) {
    if (!navigation.some(item => item.id === section)) return

    this.setData({ activeSection: section })
    const query = this.createSelectorQuery()
    query.select('.masthead').boundingClientRect()
    query.select('#' + section).boundingClientRect()
    query.selectViewport().scrollOffset()
    query.exec(([header, target, viewport]) => {
      if (!target || !viewport) return

      wx.pageScrollTo({
        scrollTop: Math.max(0, viewport.scrollTop + target.top - (header ? header.height : 0)),
        duration: 250,
      })
    })
  },

  scrollToTop() {
    this.setData({ activeSection: '' })
    wx.pageScrollTo({ scrollTop: 0, duration: 250 })
  },

  selectYear({ currentTarget: { dataset: { year } } }) {
    const event = timeline.find(item => item.year === year)
    if (event) this.setData({ activeYear: year, event })
  },

  selectFilter({ currentTarget: { dataset: { filter } } }) {
    if (!filters.some(item => item.id === filter)) return

    const visibleArtifacts = filter === 'all'
      ? artifacts
      : artifacts.filter(item => item.category === filter)
    this.setData({ activeFilter: filter, visibleArtifacts })
  },

  openDetail({ currentTarget: { dataset: { id } } }) {
    const detail = artifacts.find(item => item.id === id)
    if (detail) this.setData({ detail })
  },

  closeDetail() {
    this.setData({ detail: null })
  },

  openPhoto({ currentTarget: { dataset: { id } } }) {
    const photo = artifacts.find(item => item.id === id)
    if (photo) this.setData({ photo })
  },

  closePhoto() {
    this.setData({ photo: null })
  },

  toggleQuestion({ currentTarget: { dataset: { id } } }) {
    if (!mysteries.some(item => item.id === id)) return
    this.setData({ ['openedQuestions.' + id]: !this.data.openedQuestions[id] })
  },

  toggleCredits() {
    this.setData({ creditsOpen: !this.data.creditsOpen })
  },

  copyLink({ currentTarget: { dataset: { url } } }) {
    if (url) wx.setClipboardData({ data: url })
  },

  stopTouch() {},
})
