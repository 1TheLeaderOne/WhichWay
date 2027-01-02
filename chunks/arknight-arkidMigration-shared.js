import { lib as m, game as g } from "noname";
import { whichWayUtil as _ } from "./utill.js";
import { onSetDev as x, onExtension as w } from "./hooks.js";
const d = {
  noname: {
    //最佳版本
    new: "1.11.7",
    //最低版本
    over: "1.11.7"
  },
  ext: "1.8"
};
class b {
  get lastCheckedExtVersion() {
    return _.config("lastCheckedExtVersion") || "";
  }
  get lastCheckedNonameVersion() {
    return _.config("lastCheckedNonameVersion") || "";
  }
  get noname() {
    return d.noname;
  }
  get ext() {
    return d.ext;
  }
  /**
   * 扩展版本是否发生变化
   */
  extVersionChanged = !1;
  /**
   * 本体版本是否发生变化
   */
  nonameVersionChanged = !1;
  /**
   * 检查版本兼容性：
   * - 仅当（当前扩展版本, 当前无名杀版本）与上次检查的组合不同时，才执行检查
   * - 兼容则静默通过；不兼容则弹窗，之后仍记录该组合为“已检查”
   */
  checkVersionCompatible() {
    const c = this.checkVersion(this.ext, this.lastCheckedExtVersion) === 0, a = this.checkVersion(m.version, this.lastCheckedNonameVersion) === 0;
    if (c && a)
      return !0;
    this.extVersionChanged = !c, this.nonameVersionChanged = !a;
    const t = this.checkVersion(m.version, this.noname.over), r = this.checkVersion(m.version, this.noname.new);
    let n = !1;
    return t < 0 ? confirm(
      `⚠️ 【驶舰之向】当前无名杀版本 (${m.version}) 低于最低要求 (${this.noname.over})！
可能导致严重错误或崩溃。
推荐升级至 ${this.noname.new}。
点击“确定”将立即禁用本扩展。`
    ) && (_.disableExtension(), n = !0) : r < 0 && confirm(
      `ℹ️ 【驶舰之向】当前无名杀版本 (${m.version}) 低于推荐版本 (${this.noname.new})。
部分新功能可能受限或表现异常。
点击“确定”可禁用本扩展。`
    ) && (_.disableExtension(), n = !0), this._saveLastCheckedVersions(), !n;
  }
  /**
   * 保存当前版本组合为“已检查”
   * @private
   */
  _saveLastCheckedVersions() {
    _.saveConfig("lastCheckedExtVersion", this.ext), _.saveConfig("lastCheckedNonameVersion", m.version);
  }
  /**
   * 版本比较：v1 vs v2
   * @param {string} v1
   * @param {string} v2
   * @returns {number} -1: v1 < v2, 0: v1 == v2, 1: v1 > v2
   */
  checkVersion(c, a) {
    if (!c || !a) return c === a ? 0 : c ? 1 : -1;
    const t = c.split(".").map(Number), r = a.split(".").map(Number), n = Math.max(t.length, r.length);
    for (let s = 0; s < n; s++) {
      const e = t[s] || 0, h = r[s] || 0;
      if (e < h) return -1;
      if (e > h) return 1;
    }
    return 0;
  }
}
const p = new b();
x({
  name: "whichWayVersion_dev",
  fn: () => {
    window.whichWayVersion = p;
  },
  priority: 0
});
w({
  name: "whichWayVersion_register",
  fn: () => {
    window.whichWay.register("version", p);
  }
});
async function gs(o) {
  const c = /* @__PURE__ */ new Map();
  for (const n of o) {
    if (c.has(n.name)) throw new Error(`[stageLoader] 阶段名重复: ${n.name}`);
    c.set(n.name, n);
  }
  {
    const n = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), e = [], h = (i) => {
      if (s.has(i)) return;
      if (n.has(i)) {
        const u = e.indexOf(i), k = [...e.slice(u), i].join(" -> ");
        throw new Error(`[stageLoader] 阶段依赖存在环: ${k}`);
      }
      n.add(i), e.push(i);
      const z = c.get(i);
      if (!z)
        throw e.pop(), n.delete(i), new Error(`[stageLoader] 依赖了不存在的阶段 "${i}"`);
      for (const u of z.deps || []) h(u);
      e.pop(), n.delete(i), s.add(i);
    };
    for (const i of o) h(i.name);
  }
  const a = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), r = (n) => {
    const s = a.get(n.name);
    if (s) return s;
    const e = (async () => {
      n.deps?.length && await Promise.all(
        n.deps.map((i) => {
          const z = c.get(i);
          if (!z) throw new Error(`[stageLoader] 阶段 "${n.name}" 依赖了不存在的阶段 "${i}"`);
          return r(z);
        })
      );
      const h = performance.now();
      try {
        await n.load();
      } catch (i) {
        if (console.error(`[WhichWay] 阶段 "${n.name}" 加载失败`, i), !n.optional) throw i;
      } finally {
        t.set(n.name, performance.now() - h);
      }
    })();
    return a.set(n.name, e), e;
  };
  return await Promise.all(o.map(r)), o.map((n) => [n.name, t.get(n.name) ?? 0]);
}
const v = "char_450_necras", C = "char_4218_aigis", j = "char_4009_irene", V = "char_338_iris", W = "char_4178_alanna", S = "char_002_amiya", $ = "char_225_haak", q = "char_291_aglina", E = "char_218_cuttle", L = "char_456_ash", A = "char_4132_ascln", N = "char_4186_tmoris", O = "char_4166_varkis", I = "char_204_platnm", M = "char_128_plosis", P = "char_4072_ironmn", R = "char_4037_demetr", J = "char_487_bobb", T = "char_252_bibeak", U = "char_4223_botany", X = "char_4155_talr", Z = "char_286_cast3", D = "char_445_wscoot", K = "char_377_gdglow", G = "char_010_chen", H = "char_4065_judge", Y = "char_2024_chyue", B = "char_4198_christ", F = "char_174_slbell", Q = "char_494_vendla", nn = "char_362_saga", rn = "char_4110_delphn", cn = "char_102_texas", an = "char_4195_radian", sn = "char_4191_tippi", on = "char_4125_rdoc", tn = "char_4208_wintim", en = "char_4048_doroth", _n = "char_4123_ela", hn = "char_4148_philae", mn = "char_300_phenxi", fn = "char_4182_oblvns", zn = "char_222_bpipe", ln = "char_4016_kazema", un = "char_4222_taraxa", gn = "char_4093_frston", dn = "char_106_franka", yn = "char_4031_liesel", pn = "char_4227_gallus", kn = "char_220_grani", xn = "char_326_glacus", wn = "char_474_glady", bn = "char_4163_rosesa", vn = "char_394_hadiya", Cn = "char_4045_heidi", jn = "char_4066_highmo", Vn = "char_4079_haini", Wn = "char_4039_horn", Sn = "char_4088_hodrer", $n = "char_4046_ebnhlz", qn = "char_340_shwaz", En = "char_188_helage", Ln = "char_144_red", An = "char_4023_rfalcn", Nn = "char_4055_bgsnow", On = "char_017_huang", In = "char_4220_kormr", Mn = "char_4027_heyak", Pn = "char_4124_iana", Rn = "char_4116_blkkgt", Jn = "char_4237_jcinta", Tn = "char_293_thorns", Un = "char_306_leizi", Xn = "char_1042_phatm2", Zn = "char_4230_mcnist", Dn = "char_4203_kichi", Kn = "char_4221_ju", Gn = "char_003_kalts", Hn = "char_4162_cathy", Yn = "char_472_pasngr", Bn = "char_426_billro", Fn = "char_2013_cerber", Qn = "char_4231_clemnt", nr = "char_4228_closur", rr = "char_332_archet", cr = "char_250_phatom", ar = "char_4142_laios", sr = "char_4117_ray", or = "char_285_medic2", tr = "char_129_bluep", ir = "char_322_lmlee", er = "char_4193_lemuen", _r = "char_194_leto", hr = "char_4225_tanya", mr = "char_115_headbr", fr = "char_358_lisa", zr = "char_2023_ling", lr = "char_148_nearl", ur = "char_4187_graceb", gr = "char_206_gnosis", dr = "char_4080_lin", yr = "char_4102_threye", pr = "char_4042_lumen", kr = "char_486_takila", xr = "char_4133_logos", wr = "char_4130_luton", br = "char_4232_hbound", vr = "char_4064_mlynar", Cr = "char_248_mgllan", jr = "char_4141_marcil", Vr = "char_1037_amiya3", Wr = "char_242_otter", Sr = "char_391_rosmon", $r = "char_122_beagle", qr = "char_4071_peper", Er = "char_249_mlyss", Lr = "char_4229_aphris", Ar = "char_4179_monstr", Nr = "char_213_mostma", Or = "char_4134_cetsyr", Ir = "char_4171_wulfen", Mr = "char_4138_narant", Pr = "char_4212_nasti", Rr = "char_103_angel", Jr = "char_2014_nian", Tr = "char_4146_nymph", Ur = "char_311_mudrok", Xr = "char_4173_nowell", Zr = "char_485_pallas", Dr = "char_4234_pedro", Kr = "char_4058_pepe", Gr = "char_4136_phonor", Hr = "char_4144_chilc", Yr = "char_479_sleach", Br = "char_4082_qiubai", Fr = "char_4026_vulpis", Qr = "char_4183_mortis", nc = "char_202_demkni", rc = "char_4184_dolris", cc = "char_1050_chen3", ac = "char_350_surtr", sc = "char_416_zumama", oc = "char_4143_sensi", tc = "char_4235_thumpy", ic = "char_457_blitz", ec = "char_147_shining", _c = "char_264_f12yin", hc = "char_469_indigo", mc = "char_4137_udflow", fc = "char_1502_crosly", zc = "char_215_mantic", lc = "char_4236_tmslot", uc = "char_458_rfrost", gc = "char_193_frostl", dc = "char_4177_brigid", yc = "char_437_mizuki", pc = "char_2025_shu", kc = "char_263_skadi", xc = "char_427_vigil", wc = "char_4199_makiri", bc = "char_1001_amiya2", vc = "char_1015_aglna2", Cc = "char_1046_sbell2", jc = "char_1028_texas2", Vc = "char_1036_fang2", Wc = "char_1024_hbisc2", Sc = "char_1030_noirc2", $c = "char_1031_slent2", qc = "char_1026_gvial2", Ec = "char_1039_thorn2", Lc = "char_1034_jesca2", Ac = "char_1043_leizi2", Nc = "char_1052_kalts2", Oc = "char_1049_catap2", Ic = "char_1038_whitw2", Mc = "char_1051_headb2", Pc = "char_1014_nearl2", Rc = "char_1041_angel2", Jc = "char_1033_swire2", Tc = "char_1012_skadi2", Uc = "char_1032_excu2", Xc = "char_1022_flwr2", Zc = "char_1020_reed2", Dc = "char_1019_siege2", Kc = "char_1016_agoat2", Gc = "char_1044_hsgma2", Hc = "char_1047_halo2", Yc = "char_1029_yato2", Bc = "char_1045_svash2", Fc = "char_1023_ghost2", Qc = "char_1048_orchd2", na = "char_1013_chen2", ra = "char_4139_papyrs", ca = "char_245_cello", aa = "char_151_myrtle", sa = "char_4164_tecno", oa = "char_376_therex", ta = "char_166_skfire", ia = "char_4213_skybx", ea = "char_2012_typhon", _a = "char_4056_titi", ha = "char_2027_wang", ma = "char_4119_wanqin", fa = "char_112_siege", za = "char_1035_wisdel", la = "char_4098_vvana", ua = "char_4226_veen", ga = "char_400_weedy", da = "char_4081_warmy", ya = "char_113_cqbw", pa = "char_4145_ulpia", ka = "char_4224_turdus", xa = "char_423_blemsh", wa = "char_4214_cairn", ba = "char_497_ctable", va = "char_4122_grabds", Ca = "char_180_amgoat", ja = "char_4051_akkord", Va = "char_2015_dusk", Wa = "char_274_astesi", Sa = "char_136_hsguma", $a = "char_135_halo", qa = "char_4172_xingzh", Ea = "char_4194_rmixer", La = "char_4151_tinman", Aa = "char_336_folivo", Na = "char_4211_snhunt", Oa = "char_4052_surfer", Ia = "char_420_flamtl", Ma = "char_173_slchan", Pa = "char_4013_kjera", Ra = "char_164_nightm", Ja = "char_179_cgbird", Ta = "char_134_ifrit", Ua = "char_4010_etlchi", Xa = "char_4087_ines", Za = "char_172_svrash", Da = "char_155_tiger", Ka = "char_4185_amoris", Ga = "char_430_fartth", Ha = "char_4100_caper", Ya = "char_4219_yukari", Ba = "char_421_crow", Fa = "char_2026_yu", Qa = "char_4165_ctrail", ns = "char_4196_reckpr", rs = "char_219_meteo", cs = "char_197_poca", as = "char_459_tachak", ss = "char_4204_mantra", os = "char_4207_branch", ts = "char_4011_lessng", is = "char_1040_blaze2", es = "char_4202_haruka", _s = "char_4121_zuole", hs = {
  aibulanamrfz: v,
  aiguisimrfz: C,
  ailinimrfz: j,
  ailisimrfz: V,
  alannamrfz: W,
  amiyamrfz: S,
  amrfz: $,
  anjielinamrfz: q,
  anzhelamrfz: E,
  ashmrfz: L,
  asikalunmrfz: A,
  bafanhailingmrfz: N,
  baidurenmrfz: O,
  baijinmrfz: I,
  baimianxiaomrfz: M,
  baitiemrfz: P,
  beiluoneimrfz: R,
  bobumrfz: J,
  bohuimrfz: T,
  botanimrfz: U,
  caidumrfz: X,
  Castle3mrfz: Z,
  chengfengmrfz: D,
  chengshanmrfz: K,
  chenmrfz: G,
  chizuimrfz: H,
  chongyuemrfz: Y,
  Christinemrfz: B,
  chuxuemrfz: F,
  cimeimrfz: Q,
  cuoemrfz: nn,
  daifeienmrfz: rn,
  dekesasimrfz: cn,
  dianhumrfz: an,
  dibimrfz: sn,
  docmrfz: on,
  dongshimrfz: tn,
  duoluoximrfz: en,
  elamrfz: _n,
  feilaimrfz: hn,
  feiyameitamrfz: mn,
  fengchuanxiangzimrfz: fn,
  fengdimrfz: zn,
  fengwanmrfz: ln,
  fengxumrfz: un,
  friston3mrfz: gn,
  fulankamrfz: dn,
  fuzoumrfz: yn,
  gallusmrfz: pn,
  gelanimrfz: kn,
  gelaokesimrfz: xn,
  geleidiyamrfz: wn,
  guiyanmrfz: bn,
  hadiyamrfz: vn,
  haidimrfz: Cn,
  haimomrfz: jn,
  hainimrfz: Vn,
  haojiaomrfz: Wn,
  hedeleimrfz: Sn,
  heijianmrfz: $n,
  heimrfz: qn,
  helagemrfz: En,
  hongmrfz: Ln,
  hongsunmrfz: An,
  hongxuemrfz: Nn,
  huangmrfz: On,
  hulangwanmrfz: In,
  huoerhaiyamrfz: Mn,
  innamrfz: Pn,
  jianmrfz: Rn,
  jiaxintamrfz: Jn,
  jicimrfz: Tn,
  jingzhemrfz: Un,
  jiushenmrfz: Xn,
  jixieshimrfz: Zn,
  jixingmrfz: Dn,
  jumrfz: Kn,
  kaierximrfz: Gn,
  kaiselinmrfz: Hn,
  kamimrfz: Yn,
  kanielianmrfz: Bn,
  keebomrfz: Fn,
  kelaimenshamrfz: Qn,
  keluxiermrfz: nr,
  kongxianmrfz: rr,
  kuiyingmrfz: cr,
  laiousimrfz: ar,
  laiyimrfz: sr,
  Lancet2mrfz: or,
  landumrfz: tr,
  laolimrfz: ir,
  leimiuanmrfz: er,
  liexiamrfz: _r,
  liexiangmrfz: hr,
  lindongmrfz: mr,
  linglanmrfz: fr,
  lingmrfz: zr,
  linguangmrfz: lr,
  lingyinmrfz: ur,
  lingzhimrfz: gr,
  linmrfz: dr,
  linshimrfz: yr,
  liumingmrfz: pr,
  longshelanmrfz: kr,
  luogesimrfz: xr,
  lutuomrfz: wr,
  lvgumrfz: br,
  maennamrfz: vr,
  maizhelunmrfz: Cr,
  maluxiermrfz: jr,
  medical_amiyamrfz: Vr,
  meiermrfz: Wr,
  midiexiangmrfz: Sr,
  migelumrfz: $r,
  mingjiaomrfz: qr,
  miumiumrfz: Er,
  miuyinmrfz: Lr,
  mon3trmrfz: Ar,
  mositimamrfz: Nr,
  mowangmrfz: Or,
  muqianmrfz: Ir,
  narentuyamrfz: Mr,
  nasitimrfz: Pr,
  nengtianshimrfz: Rr,
  nianmrfz: Jr,
  nifumrfz: Tr,
  niyanmrfz: Ur,
  nuoweiermrfz: Xr,
  palasimrfz: Zr,
  peideluomrfz: Dr,
  peipeimrfz: Kr,
  PhonoR0mrfz: Gr,
  qierchakemrfz: Hr,
  qinliumrfz: Yr,
  qiubaimrfz: Br,
  rendongmrfz: Fr,
  ruoyemumrfz: Qr,
  saileiyamrfz: nc,
  sanjiaochuhuamrfz: rc,
  sbchenmrfz: cc,
  semrfz: ac,
  senranmrfz: sc,
  senximrfz: oc,
  shanbimrfz: tc,
  shanjimrfz: ic,
  shanlingmrfz: ec,
  shanmrfz: _c,
  shendianmrfz: hc,
  shenxunmrfz: mc,
  shijunzhemrfz: fc,
  shixiemrfz: zc,
  shiximrfz: lc,
  shuanghuamrfz: uc,
  shuangyemrfz: gc,
  shuidengxinmrfz: dc,
  shuiyuemrfz: yc,
  shumrfz: pc,
  sikadimrfz: kc,
  siyemrfz: xc,
  songtongmrfz: wc,
  spamiyamrfz: bc,
  spanjielinamrfz: vc,
  spchuxuemrfz: Cc,
  spdegoumrfz: jc,
  spfenmrfz: Vc,
  spfurongmrfz: Wc,
  spheijiaomrfz: Sc,
  sphemomrfz: $c,
  spjiaweiermrfz: qc,
  spjicimrfz: Ec,
  spjiexikamrfz: Lc,
  spjingzhemrfz: Ac,
  spkaierximrfz: Nc,
  spkongbaomrfz: Oc,
  splapulandemrfz: Ic,
  splingdongmrfz: Mc,
  splinguangmrfz: Pc,
  spnengtianshimrfz: Rc,
  spshihuaiyamrfz: Jc,
  spsikadimrfz: Tc,
  spsongzangrenmrfz: Uc,
  sptiaoxiangshimrfz: Xc,
  spweicaomrfz: Zc,
  spweinamrfz: Dc,
  spxiaoyangmrfz: Kc,
  spxingxiongmrfz: Gc,
  spxingyuanmrfz: Hc,
  spyedaomrfz: Yc,
  spyinhuimrfz: Bc,
  spyoulingshamrfz: Fc,
  spzilanmrfz: Qc,
  spzzxpmrfz: na,
  suocaomrfz: ra,
  suxinmrfz: ca,
  taojinniangmrfz: aa,
  tekenuomrfz: sa,
  THRMEXmrfz: oa,
  tianhuomrfz: ta,
  tiankonghemrfz: ia,
  tifengmrfz: ea,
  titimrfz: _a,
  wangmrfz: ha,
  wanqingmrfz: ma,
  weinamrfz: fa,
  weishidaiermrfz: za,
  weiweiannamrfz: la,
  weiyimrfz: ua,
  wendimrfz: ga,
  wenmimrfz: da,
  wmrfz: ya,
  wuerbianmrfz: pa,
  wujiumrfz: ka,
  xiaguangmrfz: xa,
  xiangshimrfz: wa,
  xiaogemrfz: ba,
  xiaomanmrfz: va,
  xiaoyangmrfz: Ca,
  xielvmrfz: ja,
  xigymrfz: Va,
  xingjimrfz: Wa,
  xingxiongmrfz: Sa,
  xingyuanmrfz: $a,
  xingzhumrfz: qa,
  xinyangjiaobanjimrfz: Ea,
  xirenmrfz: La,
  xiyinmrfz: Aa,
  xueliemrfz: Na,
  xunlanmrfz: Oa,
  yanweimrfz: Ia,
  yaxinmrfz: Ma,
  yelamrfz: Pa,
  yemomrfz: Ra,
  yeyingmrfz: Ja,
  yifulitemrfz: Ta,
  yindelaiximrfz: Ua,
  yineisimrfz: Xa,
  yinhuimrfz: Za,
  yintuoluomrfz: Da,
  youtiansiruomaimrfz: Ka,
  yuanyamrfz: Ga,
  yueyuemrfz: Ha,
  yueyuyoujialimrfz: Ya,
  yumaobimrfz: Ba,
  yumrfz: Fa,
  yunjimrfz: Qa,
  yunqingpingmrfz: ns,
  yunxingmrfz: rs,
  zaolumrfz: cs,
  zhanchemrfz: as,
  zhenyanmrfz: ss,
  zheyamrfz: os,
  zhisongmrfz: ts,
  zhuhuangmrfz: is,
  ziyeyaomrfz: es,
  zuolemrfz: _s
}, l = hs, y = "arkidMigrated";
function f(o) {
  if (!o || typeof o != "object") return 0;
  let c = 0;
  for (const a of Object.keys(o)) {
    const t = l[a];
    t !== void 0 && (Object.prototype.hasOwnProperty.call(o, t) || (o[t] = o[a]), delete o[a], c++);
  }
  return c;
}
function ms(o) {
  return o.replace(/[A-Za-z0-9_]+/g, (c) => l[c] ?? c);
}
function fs(o) {
  const c = o?.audioConfig, a = f(c?.custom);
  for (const t of Object.values(c?.custom ?? {}))
    Array.isArray(t.skills) && (t.skills = t.skills.map((r) => l[r] ?? r));
  return a && _.saveConfig("audioConfig", c), a;
}
function ds() {
  const o = Object.keys(l).length;
  if (_.config(y) === o) return;
  const c = [], a = (r, n) => {
    try {
      const s = n();
      s && c.push(`${r} ${s}`);
    } catch (s) {
      console.error(`[WhichWay] ${r} 迁移失败，已跳过`, s);
    }
  }, t = window.whichWaySave;
  a("皮肤", () => {
    const r = f(t?.skinConfig);
    return r && _.saveConfig("skinConfig", t.skinConfig), r;
  }), a("本体皮肤", () => {
    const r = m.config.skin;
    if (!r) return 0;
    let n = f(r);
    for (const s of Object.values(r)) {
      if (!Array.isArray(s)) continue;
      const e = s[1];
      if (typeof e != "string") continue;
      const h = ms(e);
      h !== e && (s[1] = h, n++);
    }
    return n && _.saveConfig("skin", r, ""), n;
  }), a("千幻皮肤", () => {
    const r = m.config.qhly_skinset;
    if (!r) return 0;
    let n = 0;
    for (const s of ["skin", "skinAudioList", "audioReplace", "djtoggle"]) n += f(r[s]);
    return n && _.saveConfig("qhly_skinset", r, ""), n;
  }), a("禁用动皮", () => {
    const r = m.config.banSkinSJZX;
    if (!r) return 0;
    const n = f(r);
    return n && g.saveConfig("banSkinSJZX", r), n;
  }), a("配音", () => fs(t)), a("模组", () => {
    const r = t?.modulesSet, n = f(r);
    return n && _.saveConfig("modulesSet", r), n;
  }), a("冲突皮肤选择", () => {
    const r = _.config("whichWay_ConfictedSkin_selectedSkins");
    if (!r) return 0;
    const n = f(r);
    return n && _.saveConfig("whichWay_ConfictedSkin_selectedSkins", r), n;
  }), g.saveConfig(`extension_WhichWay_${y}`, o), c.length && console.log(`%c[WhichWay] 旧干员id 存档迁移完成：${c.join("，")}`, "color:#4a9eff;");
}
export {
  ds as m,
  gs as r,
  p as w
};
