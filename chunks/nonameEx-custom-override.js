import { lib as n, get as l } from "noname";
n.card.binglinchengxia || (n.card.binglinchengxia = {
  fullskin: !0,
  image: "ext:WhichWay/image/card/binglinchengxia.webp",
  type: "delay",
  filterTarget: function(t, a, e) {
    return n.filter.judge(t, a, e) && a != e;
  },
  judge: function(t) {
    return l.suit(t) == "diamond" ? 0 : -3;
  },
  effect: async function(t, a, e) {
    if (t.result.bool == !1) {
      if (!e.countCards("e", function(r) {
        return n.filter.cardDiscardable(r, e, "shuiyanqijuny");
      })) {
        e.damage().set("nosource", !0);
        return;
      }
      const { control: c } = await e.chooseControl({
        controls: ["discard_card", "take_damage"],
        ai(r, i) {
          return l.damageEffect(i, r.player, i) >= 0 || i.hp >= 3 && i.countCards("e") >= 2 ? "take_damage" : "discard_card";
        }
      }).forResult();
      c == "discard_card" ? e.discard({
        cards: e.getCards("e", function(r) {
          return n.filter.cardDiscardable(r, e, "shuiyanqijuny");
        })
      }) : e.damage().set("nosource", !0);
    }
  },
  ai: {
    order: 1,
    value: 3,
    useful: 2,
    tag: {
      damage: 1,
      loseCard: 1
    },
    result: {
      target: function(t, a, e, s) {
        let c = a.getCards("e");
        if (!c.length) return -1.5;
        let r = 0;
        for (let i of c) r += l.value(i, a);
        return -Math.min(1.5, r / 5);
      }
    }
  }
}, n.translate.binglinchengxia = "兵临城下", n.translate.binglinchengxia_info = "出牌阶段，对一名其他角色使用。将此牌横置于目标角色的判定区内。目标角色于判定阶段进行判定，若判定结果不为♦，则其弃置装备区内的所有牌或受到1点伤害。");
let f = ["chenke1mrfz", "chenke2mrfz", "chenke3mrfz"], u = l.info("chenkemrfz");
for (let t of f)
  n.translate[t] = n.translate.chenkemrfz, n.translate[t + "_info"] = n.translate.chenkemrfz_info, n.skill[t] = {
    ...u,
    audio: t === "chenke3mrfz" ? "chenkemrfz" : !1
  };
