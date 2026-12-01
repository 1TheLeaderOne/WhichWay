import { defineComponent as nr, reactive as Tr, openBlock as It, createElementBlock as Pt, createElementVNode as pt, unref as se, Fragment as _e, renderList as Xe, toDisplayString as ye, withDirectives as Ir, normalizeClass as Pr, computed as Me, ref as qt, watch as wr, nextTick as Lr, onMounted as Dr, onBeforeUnmount as Or, normalizeStyle as je, createCommentVNode as Vr, render as Ge, createVNode as Fr, createApp as Nr } from "vue";
import { lib as K, get as Ot, game as ut, ui as Gt } from "noname";
import { whichWayFile as H } from "./file.js";
import { onSetDev as Ne, onContent as Be, onInit as ir, onArenaReady as Ze, onConfig as Jt } from "./hooks.js";
import { whichWayAPIOverride as Ft } from "./override.js";
import { whichWayToast as et } from "./toast.js";
import { whichWayUtil as it } from "./utill.js";
import { w as Ce } from "./arknight-arkidMigration-shared.js";
import { _ as ar } from "./_plugin-vue_export-helper.js";
import { whichWayArknight as Ae } from "./arknight.js";
var $ = /* @__PURE__ */ (function() {
  var s = function(e, d) {
    return s = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(i, t) {
      i.__proto__ = t;
    } || function(i, t) {
      for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (i[n] = t[n]);
    }, s(e, d);
  };
  return function(e, d) {
    if (typeof d != "function" && d !== null)
      throw new TypeError("Class extends value " + String(d) + " is not a constructor or null");
    s(e, d);
    function i() {
      this.constructor = e;
    }
    e.prototype = d === null ? Object.create(d) : (i.prototype = d.prototype, new i());
  };
})(), F;
(function(s) {
  var e = (function() {
    function S(m, A, I) {
      if (m == null)
        throw new Error("name cannot be null.");
      if (A == null)
        throw new Error("timelines cannot be null.");
      this.name = m, this.timelines = A, this.timelineIds = [];
      for (var T = 0; T < A.length; T++)
        this.timelineIds[A[T].getPropertyId()] = !0;
      this.duration = I;
    }
    return S.prototype.hasTimeline = function(m) {
      return this.timelineIds[m] == !0;
    }, S.prototype.apply = function(m, A, I, T, O, R, D, B) {
      if (m == null)
        throw new Error("skeleton cannot be null.");
      T && this.duration != 0 && (I %= this.duration, A > 0 && (A %= this.duration));
      for (var P = this.timelines, C = 0, k = P.length; C < k; C++)
        P[C].apply(m, A, I, O, R, D, B);
    }, S.binarySearch = function(m, A, I) {
      I === void 0 && (I = 1);
      var T = 0, O = m.length / I - 2;
      if (O == 0)
        return I;
      for (var R = O >>> 1; ; ) {
        if (m[(R + 1) * I] <= A ? T = R + 1 : O = R, T == O)
          return (T + 1) * I;
        R = T + O >>> 1;
      }
    }, S.linearSearch = function(m, A, I) {
      for (var T = 0, O = m.length - I; T <= O; T += I)
        if (m[T] > A)
          return T;
      return -1;
    }, S;
  })();
  s.Animation = e;
  var d;
  (function(S) {
    S[S.setup = 0] = "setup", S[S.first = 1] = "first", S[S.replace = 2] = "replace", S[S.add = 3] = "add";
  })(d = s.MixBlend || (s.MixBlend = {}));
  var i;
  (function(S) {
    S[S.mixIn = 0] = "mixIn", S[S.mixOut = 1] = "mixOut";
  })(i = s.MixDirection || (s.MixDirection = {}));
  var t;
  (function(S) {
    S[S.rotate = 0] = "rotate", S[S.translate = 1] = "translate", S[S.scale = 2] = "scale", S[S.shear = 3] = "shear", S[S.attachment = 4] = "attachment", S[S.color = 5] = "color", S[S.deform = 6] = "deform", S[S.event = 7] = "event", S[S.drawOrder = 8] = "drawOrder", S[S.ikConstraint = 9] = "ikConstraint", S[S.transformConstraint = 10] = "transformConstraint", S[S.pathConstraintPosition = 11] = "pathConstraintPosition", S[S.pathConstraintSpacing = 12] = "pathConstraintSpacing", S[S.pathConstraintMix = 13] = "pathConstraintMix", S[S.twoColor = 14] = "twoColor";
  })(t = s.TimelineType || (s.TimelineType = {}));
  var n = (function() {
    function S(m) {
      if (m <= 0)
        throw new Error("frameCount must be > 0: " + m);
      this.curves = s.Utils.newFloatArray((m - 1) * S.BEZIER_SIZE);
    }
    return S.prototype.getFrameCount = function() {
      return this.curves.length / S.BEZIER_SIZE + 1;
    }, S.prototype.setLinear = function(m) {
      this.curves[m * S.BEZIER_SIZE] = S.LINEAR;
    }, S.prototype.setStepped = function(m) {
      this.curves[m * S.BEZIER_SIZE] = S.STEPPED;
    }, S.prototype.getCurveType = function(m) {
      var A = m * S.BEZIER_SIZE;
      if (A == this.curves.length)
        return S.LINEAR;
      var I = this.curves[A];
      return I == S.LINEAR ? S.LINEAR : I == S.STEPPED ? S.STEPPED : S.BEZIER;
    }, S.prototype.setCurve = function(m, A, I, T, O) {
      var R = (-A * 2 + T) * 0.03, D = (-I * 2 + O) * 0.03, B = ((A - T) * 3 + 1) * 6e-3, P = ((I - O) * 3 + 1) * 6e-3, C = R * 2 + B, k = D * 2 + P, U = A * 0.3 + R + B * 0.16666667, V = I * 0.3 + D + P * 0.16666667, j = m * S.BEZIER_SIZE, Y = this.curves;
      Y[j++] = S.BEZIER;
      for (var X = U, _ = V, W = j + S.BEZIER_SIZE - 1; j < W; j += 2)
        Y[j] = X, Y[j + 1] = _, U += C, V += k, C += B, k += P, X += U, _ += V;
    }, S.prototype.getCurvePercent = function(m, A) {
      A = s.MathUtils.clamp(A, 0, 1);
      var I = this.curves, T = m * S.BEZIER_SIZE, O = I[T];
      if (O == S.LINEAR)
        return A;
      if (O == S.STEPPED)
        return 0;
      T++;
      for (var R = 0, D = T, B = T + S.BEZIER_SIZE - 1; T < B; T += 2)
        if (R = I[T], R >= A) {
          var P = void 0, C = void 0;
          return T == D ? (P = 0, C = 0) : (P = I[T - 2], C = I[T - 1]), C + (I[T + 1] - C) * (A - P) / (R - P);
        }
      var k = I[T - 1];
      return k + (1 - k) * (A - R) / (1 - R);
    }, S.LINEAR = 0, S.STEPPED = 1, S.BEZIER = 2, S.BEZIER_SIZE = 19, S;
  })();
  s.CurveTimeline = n;
  var r = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A << 1), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.rotate << 24) + this.boneIndex;
    }, m.prototype.setFrame = function(A, I, T) {
      A <<= 1, this.frames[A] = I, this.frames[A + m.ROTATION] = T;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.bones[this.boneIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.rotation = C.data.rotation;
              return;
            case d.first:
              var k = C.data.rotation - C.rotation;
              C.rotation += (k - (16384 - (16384.499999999996 - k / 360 | 0)) * 360) * R;
          }
          return;
        }
        if (T >= P[P.length - m.ENTRIES]) {
          var U = P[P.length + m.PREV_ROTATION];
          switch (D) {
            case d.setup:
              C.rotation = C.data.rotation + U * R;
              break;
            case d.first:
            case d.replace:
              U += C.data.rotation - C.rotation, U -= (16384 - (16384.499999999996 - U / 360 | 0)) * 360;
            case d.add:
              C.rotation += U * R;
          }
          return;
        }
        var V = e.binarySearch(P, T, m.ENTRIES), j = P[V + m.PREV_ROTATION], Y = P[V], X = this.getCurvePercent((V >> 1) - 1, 1 - (T - Y) / (P[V + m.PREV_TIME] - Y)), _ = P[V + m.ROTATION] - j;
        switch (_ = j + (_ - (16384 - (16384.499999999996 - _ / 360 | 0)) * 360) * X, D) {
          case d.setup:
            C.rotation = C.data.rotation + (_ - (16384 - (16384.499999999996 - _ / 360 | 0)) * 360) * R;
            break;
          case d.first:
          case d.replace:
            _ += C.data.rotation - C.rotation;
          case d.add:
            C.rotation += (_ - (16384 - (16384.499999999996 - _ / 360 | 0)) * 360) * R;
        }
      }
    }, m.ENTRIES = 2, m.PREV_TIME = -2, m.PREV_ROTATION = -1, m.ROTATION = 1, m;
  })(n);
  s.RotateTimeline = r;
  var a = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.translate << 24) + this.boneIndex;
    }, m.prototype.setFrame = function(A, I, T, O) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.X] = T, this.frames[A + m.Y] = O;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.bones[this.boneIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.x = C.data.x, C.y = C.data.y;
              return;
            case d.first:
              C.x += (C.data.x - C.x) * R, C.y += (C.data.y - C.y) * R;
          }
          return;
        }
        var k = 0, U = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_X], U = P[P.length + m.PREV_Y];
        else {
          var V = e.binarySearch(P, T, m.ENTRIES);
          k = P[V + m.PREV_X], U = P[V + m.PREV_Y];
          var j = P[V], Y = this.getCurvePercent(V / m.ENTRIES - 1, 1 - (T - j) / (P[V + m.PREV_TIME] - j));
          k += (P[V + m.X] - k) * Y, U += (P[V + m.Y] - U) * Y;
        }
        switch (D) {
          case d.setup:
            C.x = C.data.x + k * R, C.y = C.data.y + U * R;
            break;
          case d.first:
          case d.replace:
            C.x += (C.data.x + k - C.x) * R, C.y += (C.data.y + U - C.y) * R;
            break;
          case d.add:
            C.x += k * R, C.y += U * R;
        }
      }
    }, m.ENTRIES = 3, m.PREV_TIME = -3, m.PREV_X = -2, m.PREV_Y = -1, m.X = 1, m.Y = 2, m;
  })(n);
  s.TranslateTimeline = a;
  var f = (function(S) {
    $(m, S);
    function m(A) {
      return S.call(this, A) || this;
    }
    return m.prototype.getPropertyId = function() {
      return (t.scale << 24) + this.boneIndex;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.bones[this.boneIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.scaleX = C.data.scaleX, C.scaleY = C.data.scaleY;
              return;
            case d.first:
              C.scaleX += (C.data.scaleX - C.scaleX) * R, C.scaleY += (C.data.scaleY - C.scaleY) * R;
          }
          return;
        }
        var k = 0, U = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_X] * C.data.scaleX, U = P[P.length + m.PREV_Y] * C.data.scaleY;
        else {
          var V = e.binarySearch(P, T, m.ENTRIES);
          k = P[V + m.PREV_X], U = P[V + m.PREV_Y];
          var j = P[V], Y = this.getCurvePercent(V / m.ENTRIES - 1, 1 - (T - j) / (P[V + m.PREV_TIME] - j));
          k = (k + (P[V + m.X] - k) * Y) * C.data.scaleX, U = (U + (P[V + m.Y] - U) * Y) * C.data.scaleY;
        }
        if (R == 1)
          D == d.add ? (C.scaleX += k - C.data.scaleX, C.scaleY += U - C.data.scaleY) : (C.scaleX = k, C.scaleY = U);
        else {
          var X = 0, _ = 0;
          if (B == i.mixOut)
            switch (D) {
              case d.setup:
                X = C.data.scaleX, _ = C.data.scaleY, C.scaleX = X + (Math.abs(k) * s.MathUtils.signum(X) - X) * R, C.scaleY = _ + (Math.abs(U) * s.MathUtils.signum(_) - _) * R;
                break;
              case d.first:
              case d.replace:
                X = C.scaleX, _ = C.scaleY, C.scaleX = X + (Math.abs(k) * s.MathUtils.signum(X) - X) * R, C.scaleY = _ + (Math.abs(U) * s.MathUtils.signum(_) - _) * R;
                break;
              case d.add:
                X = C.scaleX, _ = C.scaleY, C.scaleX = X + (Math.abs(k) * s.MathUtils.signum(X) - C.data.scaleX) * R, C.scaleY = _ + (Math.abs(U) * s.MathUtils.signum(_) - C.data.scaleY) * R;
            }
          else
            switch (D) {
              case d.setup:
                X = Math.abs(C.data.scaleX) * s.MathUtils.signum(k), _ = Math.abs(C.data.scaleY) * s.MathUtils.signum(U), C.scaleX = X + (k - X) * R, C.scaleY = _ + (U - _) * R;
                break;
              case d.first:
              case d.replace:
                X = Math.abs(C.scaleX) * s.MathUtils.signum(k), _ = Math.abs(C.scaleY) * s.MathUtils.signum(U), C.scaleX = X + (k - X) * R, C.scaleY = _ + (U - _) * R;
                break;
              case d.add:
                X = s.MathUtils.signum(k), _ = s.MathUtils.signum(U), C.scaleX = Math.abs(C.scaleX) * X + (k - Math.abs(C.data.scaleX) * X) * R, C.scaleY = Math.abs(C.scaleY) * _ + (U - Math.abs(C.data.scaleY) * _) * R;
            }
        }
      }
    }, m;
  })(a);
  s.ScaleTimeline = f;
  var l = (function(S) {
    $(m, S);
    function m(A) {
      return S.call(this, A) || this;
    }
    return m.prototype.getPropertyId = function() {
      return (t.shear << 24) + this.boneIndex;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.bones[this.boneIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.shearX = C.data.shearX, C.shearY = C.data.shearY;
              return;
            case d.first:
              C.shearX += (C.data.shearX - C.shearX) * R, C.shearY += (C.data.shearY - C.shearY) * R;
          }
          return;
        }
        var k = 0, U = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_X], U = P[P.length + m.PREV_Y];
        else {
          var V = e.binarySearch(P, T, m.ENTRIES);
          k = P[V + m.PREV_X], U = P[V + m.PREV_Y];
          var j = P[V], Y = this.getCurvePercent(V / m.ENTRIES - 1, 1 - (T - j) / (P[V + m.PREV_TIME] - j));
          k = k + (P[V + m.X] - k) * Y, U = U + (P[V + m.Y] - U) * Y;
        }
        switch (D) {
          case d.setup:
            C.shearX = C.data.shearX + k * R, C.shearY = C.data.shearY + U * R;
            break;
          case d.first:
          case d.replace:
            C.shearX += (C.data.shearX + k - C.shearX) * R, C.shearY += (C.data.shearY + U - C.shearY) * R;
            break;
          case d.add:
            C.shearX += k * R, C.shearY += U * R;
        }
      }
    }, m;
  })(a);
  s.ShearTimeline = l;
  var p = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.color << 24) + this.slotIndex;
    }, m.prototype.setFrame = function(A, I, T, O, R, D) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.R] = T, this.frames[A + m.G] = O, this.frames[A + m.B] = R, this.frames[A + m.A] = D;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = A.slots[this.slotIndex];
      if (P.bone.active) {
        var C = this.frames;
        if (T < C[0]) {
          switch (D) {
            case d.setup:
              P.color.setFromColor(P.data.color);
              return;
            case d.first:
              var k = P.color, U = P.data.color;
              k.add((U.r - k.r) * R, (U.g - k.g) * R, (U.b - k.b) * R, (U.a - k.a) * R);
          }
          return;
        }
        var V = 0, j = 0, Y = 0, X = 0;
        if (T >= C[C.length - m.ENTRIES]) {
          var _ = C.length;
          V = C[_ + m.PREV_R], j = C[_ + m.PREV_G], Y = C[_ + m.PREV_B], X = C[_ + m.PREV_A];
        } else {
          var W = e.binarySearch(C, T, m.ENTRIES);
          V = C[W + m.PREV_R], j = C[W + m.PREV_G], Y = C[W + m.PREV_B], X = C[W + m.PREV_A];
          var N = C[W], L = this.getCurvePercent(W / m.ENTRIES - 1, 1 - (T - N) / (C[W + m.PREV_TIME] - N));
          V += (C[W + m.R] - V) * L, j += (C[W + m.G] - j) * L, Y += (C[W + m.B] - Y) * L, X += (C[W + m.A] - X) * L;
        }
        if (R == 1)
          P.color.set(V, j, Y, X);
        else {
          var k = P.color;
          D == d.setup && k.setFromColor(P.data.color), k.add((V - k.r) * R, (j - k.g) * R, (Y - k.b) * R, (X - k.a) * R);
        }
      }
    }, m.ENTRIES = 5, m.PREV_TIME = -5, m.PREV_R = -4, m.PREV_G = -3, m.PREV_B = -2, m.PREV_A = -1, m.R = 1, m.G = 2, m.B = 3, m.A = 4, m;
  })(n);
  s.ColorTimeline = p;
  var u = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.twoColor << 24) + this.slotIndex;
    }, m.prototype.setFrame = function(A, I, T, O, R, D, B, P, C) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.R] = T, this.frames[A + m.G] = O, this.frames[A + m.B] = R, this.frames[A + m.A] = D, this.frames[A + m.R2] = B, this.frames[A + m.G2] = P, this.frames[A + m.B2] = C;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = A.slots[this.slotIndex];
      if (P.bone.active) {
        var C = this.frames;
        if (T < C[0]) {
          switch (D) {
            case d.setup:
              P.color.setFromColor(P.data.color), P.darkColor.setFromColor(P.data.darkColor);
              return;
            case d.first:
              var k = P.color, U = P.darkColor, V = P.data.color, j = P.data.darkColor;
              k.add((V.r - k.r) * R, (V.g - k.g) * R, (V.b - k.b) * R, (V.a - k.a) * R), U.add((j.r - U.r) * R, (j.g - U.g) * R, (j.b - U.b) * R, 0);
          }
          return;
        }
        var Y = 0, X = 0, _ = 0, W = 0, N = 0, L = 0, G = 0;
        if (T >= C[C.length - m.ENTRIES]) {
          var z = C.length;
          Y = C[z + m.PREV_R], X = C[z + m.PREV_G], _ = C[z + m.PREV_B], W = C[z + m.PREV_A], N = C[z + m.PREV_R2], L = C[z + m.PREV_G2], G = C[z + m.PREV_B2];
        } else {
          var Z = e.binarySearch(C, T, m.ENTRIES);
          Y = C[Z + m.PREV_R], X = C[Z + m.PREV_G], _ = C[Z + m.PREV_B], W = C[Z + m.PREV_A], N = C[Z + m.PREV_R2], L = C[Z + m.PREV_G2], G = C[Z + m.PREV_B2];
          var q = C[Z], Q = this.getCurvePercent(Z / m.ENTRIES - 1, 1 - (T - q) / (C[Z + m.PREV_TIME] - q));
          Y += (C[Z + m.R] - Y) * Q, X += (C[Z + m.G] - X) * Q, _ += (C[Z + m.B] - _) * Q, W += (C[Z + m.A] - W) * Q, N += (C[Z + m.R2] - N) * Q, L += (C[Z + m.G2] - L) * Q, G += (C[Z + m.B2] - G) * Q;
        }
        if (R == 1)
          P.color.set(Y, X, _, W), P.darkColor.set(N, L, G, 1);
        else {
          var k = P.color, U = P.darkColor;
          D == d.setup && (k.setFromColor(P.data.color), U.setFromColor(P.data.darkColor)), k.add((Y - k.r) * R, (X - k.g) * R, (_ - k.b) * R, (W - k.a) * R), U.add((N - U.r) * R, (L - U.g) * R, (G - U.b) * R, 0);
        }
      }
    }, m.ENTRIES = 8, m.PREV_TIME = -8, m.PREV_R = -7, m.PREV_G = -6, m.PREV_B = -5, m.PREV_A = -4, m.PREV_R2 = -3, m.PREV_G2 = -2, m.PREV_B2 = -1, m.R = 1, m.G = 2, m.B = 3, m.A = 4, m.R2 = 5, m.G2 = 6, m.B2 = 7, m;
  })(n);
  s.TwoColorTimeline = u;
  var o = (function() {
    function S(m) {
      this.frames = s.Utils.newFloatArray(m), this.attachmentNames = new Array(m);
    }
    return S.prototype.getPropertyId = function() {
      return (t.attachment << 24) + this.slotIndex;
    }, S.prototype.getFrameCount = function() {
      return this.frames.length;
    }, S.prototype.setFrame = function(m, A, I) {
      this.frames[m] = A, this.attachmentNames[m] = I;
    }, S.prototype.apply = function(m, A, I, T, O, R, D) {
      var B = m.slots[this.slotIndex];
      if (B.bone.active) {
        if (D == i.mixOut) {
          R == d.setup && this.setAttachment(m, B, B.data.attachmentName);
          return;
        }
        var P = this.frames;
        if (I < P[0]) {
          (R == d.setup || R == d.first) && this.setAttachment(m, B, B.data.attachmentName);
          return;
        }
        var C = 0;
        I >= P[P.length - 1] ? C = P.length - 1 : C = e.binarySearch(P, I, 1) - 1;
        var k = this.attachmentNames[C];
        m.slots[this.slotIndex].setAttachment(k == null ? null : m.getAttachment(this.slotIndex, k));
      }
    }, S.prototype.setAttachment = function(m, A, I) {
      A.setAttachment(I == null ? null : m.getAttachment(this.slotIndex, I));
    }, S;
  })();
  s.AttachmentTimeline = o;
  var h = null, v = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A), I.frameVertices = new Array(A), h == null && (h = s.Utils.newFloatArray(64)), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.deform << 27) + +this.attachment.id + this.slotIndex;
    }, m.prototype.setFrame = function(A, I, T) {
      this.frames[A] = I, this.frameVertices[A] = T;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = A.slots[this.slotIndex];
      if (P.bone.active) {
        var C = P.getAttachment();
        if (!(!(C instanceof s.VertexAttachment) || C.deformAttachment != this.attachment)) {
          var k = P.deform;
          k.length == 0 && (D = d.setup);
          var U = this.frameVertices, V = U[0].length, j = this.frames;
          if (T < j[0]) {
            var Y = C;
            switch (D) {
              case d.setup:
                k.length = 0;
                return;
              case d.first:
                if (R == 1) {
                  k.length = 0;
                  break;
                }
                var X = s.Utils.setArraySize(k, V);
                if (Y.bones == null)
                  for (var _ = Y.vertices, W = 0; W < V; W++)
                    X[W] += (_[W] - X[W]) * R;
                else {
                  R = 1 - R;
                  for (var W = 0; W < V; W++)
                    X[W] *= R;
                }
            }
            return;
          }
          var N = s.Utils.setArraySize(k, V);
          if (T >= j[j.length - 1]) {
            var L = U[j.length - 1];
            if (R == 1)
              if (D == d.add) {
                var Y = C;
                if (Y.bones == null)
                  for (var _ = Y.vertices, G = 0; G < V; G++)
                    N[G] += L[G] - _[G];
                else
                  for (var z = 0; z < V; z++)
                    N[z] += L[z];
              } else
                s.Utils.arrayCopy(L, 0, N, 0, V);
            else
              switch (D) {
                case d.setup: {
                  var Z = C;
                  if (Z.bones == null)
                    for (var _ = Z.vertices, q = 0; q < V; q++) {
                      var Q = _[q];
                      N[q] = Q + (L[q] - Q) * R;
                    }
                  else
                    for (var tt = 0; tt < V; tt++)
                      N[tt] = L[tt] * R;
                  break;
                }
                case d.first:
                case d.replace:
                  for (var J = 0; J < V; J++)
                    N[J] += (L[J] - N[J]) * R;
                  break;
                case d.add:
                  var Y = C;
                  if (Y.bones == null)
                    for (var _ = Y.vertices, at = 0; at < V; at++)
                      N[at] += (L[at] - _[at]) * R;
                  else
                    for (var nt = 0; nt < V; nt++)
                      N[nt] += L[nt] * R;
              }
            return;
          }
          var ft = e.binarySearch(j, T), dt = U[ft - 1], st = U[ft], vt = j[ft], ot = this.getCurvePercent(ft - 1, 1 - (T - vt) / (j[ft - 1] - vt));
          if (R == 1)
            if (D == d.add) {
              var Y = C;
              if (Y.bones == null)
                for (var _ = Y.vertices, lt = 0; lt < V; lt++) {
                  var rt = dt[lt];
                  N[lt] += rt + (st[lt] - rt) * ot - _[lt];
                }
              else
                for (var kt = 0; kt < V; kt++) {
                  var rt = dt[kt];
                  N[kt] += rt + (st[kt] - rt) * ot;
                }
            } else
              for (var gt = 0; gt < V; gt++) {
                var rt = dt[gt];
                N[gt] = rt + (st[gt] - rt) * ot;
              }
          else
            switch (D) {
              case d.setup: {
                var Wt = C;
                if (Wt.bones == null)
                  for (var _ = Wt.vertices, xt = 0; xt < V; xt++) {
                    var rt = dt[xt], Q = _[xt];
                    N[xt] = Q + (rt + (st[xt] - rt) * ot - Q) * R;
                  }
                else
                  for (var Tt = 0; Tt < V; Tt++) {
                    var rt = dt[Tt];
                    N[Tt] = (rt + (st[Tt] - rt) * ot) * R;
                  }
                break;
              }
              case d.first:
              case d.replace:
                for (var Mt = 0; Mt < V; Mt++) {
                  var rt = dt[Mt];
                  N[Mt] += (rt + (st[Mt] - rt) * ot - N[Mt]) * R;
                }
                break;
              case d.add:
                var Y = C;
                if (Y.bones == null)
                  for (var _ = Y.vertices, Yt = 0; Yt < V; Yt++) {
                    var rt = dt[Yt];
                    N[Yt] += (rt + (st[Yt] - rt) * ot - _[Yt]) * R;
                  }
                else
                  for (var bt = 0; bt < V; bt++) {
                    var rt = dt[bt];
                    N[bt] += (rt + (st[bt] - rt) * ot) * R;
                  }
            }
        }
      }
    }, m;
  })(n);
  s.DeformTimeline = v;
  var c = (function() {
    function S(m) {
      this.frames = s.Utils.newFloatArray(m), this.events = new Array(m);
    }
    return S.prototype.getPropertyId = function() {
      return t.event << 24;
    }, S.prototype.getFrameCount = function() {
      return this.frames.length;
    }, S.prototype.setFrame = function(m, A) {
      this.frames[m] = A.time, this.events[m] = A;
    }, S.prototype.apply = function(m, A, I, T, O, R, D) {
      if (T != null) {
        var B = this.frames, P = this.frames.length;
        if (A > I)
          this.apply(m, A, Number.MAX_VALUE, T, O, R, D), A = -1;
        else if (A >= B[P - 1])
          return;
        if (!(I < B[0])) {
          var C = 0;
          if (A < B[0])
            C = 0;
          else {
            C = e.binarySearch(B, A);
            for (var k = B[C]; C > 0 && B[C - 1] == k; )
              C--;
          }
          for (; C < P && I >= B[C]; C++)
            T.push(this.events[C]);
        }
      }
    }, S;
  })();
  s.EventTimeline = c;
  var y = (function() {
    function S(m) {
      this.frames = s.Utils.newFloatArray(m), this.drawOrders = new Array(m);
    }
    return S.prototype.getPropertyId = function() {
      return t.drawOrder << 24;
    }, S.prototype.getFrameCount = function() {
      return this.frames.length;
    }, S.prototype.setFrame = function(m, A, I) {
      this.frames[m] = A, this.drawOrders[m] = I;
    }, S.prototype.apply = function(m, A, I, T, O, R, D) {
      var B = m.drawOrder, P = m.slots;
      if (D == i.mixOut) {
        R == d.setup && s.Utils.arrayCopy(m.slots, 0, m.drawOrder, 0, m.slots.length);
        return;
      }
      var C = this.frames;
      if (I < C[0]) {
        (R == d.setup || R == d.first) && s.Utils.arrayCopy(m.slots, 0, m.drawOrder, 0, m.slots.length);
        return;
      }
      var k = 0;
      I >= C[C.length - 1] ? k = C.length - 1 : k = e.binarySearch(C, I) - 1;
      var U = this.drawOrders[k];
      if (U == null)
        s.Utils.arrayCopy(P, 0, B, 0, P.length);
      else
        for (var V = 0, j = U.length; V < j; V++)
          B[V] = P[U[V]];
    }, S;
  })();
  s.DrawOrderTimeline = y;
  var M = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.ikConstraint << 24) + this.ikConstraintIndex;
    }, m.prototype.setFrame = function(A, I, T, O, R, D, B) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.MIX] = T, this.frames[A + m.SOFTNESS] = O, this.frames[A + m.BEND_DIRECTION] = R, this.frames[A + m.COMPRESS] = D ? 1 : 0, this.frames[A + m.STRETCH] = B ? 1 : 0;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.ikConstraints[this.ikConstraintIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.mix = C.data.mix, C.softness = C.data.softness, C.bendDirection = C.data.bendDirection, C.compress = C.data.compress, C.stretch = C.data.stretch;
              return;
            case d.first:
              C.mix += (C.data.mix - C.mix) * R, C.softness += (C.data.softness - C.softness) * R, C.bendDirection = C.data.bendDirection, C.compress = C.data.compress, C.stretch = C.data.stretch;
          }
          return;
        }
        if (T >= P[P.length - m.ENTRIES]) {
          D == d.setup ? (C.mix = C.data.mix + (P[P.length + m.PREV_MIX] - C.data.mix) * R, C.softness = C.data.softness + (P[P.length + m.PREV_SOFTNESS] - C.data.softness) * R, B == i.mixOut ? (C.bendDirection = C.data.bendDirection, C.compress = C.data.compress, C.stretch = C.data.stretch) : (C.bendDirection = P[P.length + m.PREV_BEND_DIRECTION], C.compress = P[P.length + m.PREV_COMPRESS] != 0, C.stretch = P[P.length + m.PREV_STRETCH] != 0)) : (C.mix += (P[P.length + m.PREV_MIX] - C.mix) * R, C.softness += (P[P.length + m.PREV_SOFTNESS] - C.softness) * R, B == i.mixIn && (C.bendDirection = P[P.length + m.PREV_BEND_DIRECTION], C.compress = P[P.length + m.PREV_COMPRESS] != 0, C.stretch = P[P.length + m.PREV_STRETCH] != 0));
          return;
        }
        var k = e.binarySearch(P, T, m.ENTRIES), U = P[k + m.PREV_MIX], V = P[k + m.PREV_SOFTNESS], j = P[k], Y = this.getCurvePercent(k / m.ENTRIES - 1, 1 - (T - j) / (P[k + m.PREV_TIME] - j));
        D == d.setup ? (C.mix = C.data.mix + (U + (P[k + m.MIX] - U) * Y - C.data.mix) * R, C.softness = C.data.softness + (V + (P[k + m.SOFTNESS] - V) * Y - C.data.softness) * R, B == i.mixOut ? (C.bendDirection = C.data.bendDirection, C.compress = C.data.compress, C.stretch = C.data.stretch) : (C.bendDirection = P[k + m.PREV_BEND_DIRECTION], C.compress = P[k + m.PREV_COMPRESS] != 0, C.stretch = P[k + m.PREV_STRETCH] != 0)) : (C.mix += (U + (P[k + m.MIX] - U) * Y - C.mix) * R, C.softness += (V + (P[k + m.SOFTNESS] - V) * Y - C.softness) * R, B == i.mixIn && (C.bendDirection = P[k + m.PREV_BEND_DIRECTION], C.compress = P[k + m.PREV_COMPRESS] != 0, C.stretch = P[k + m.PREV_STRETCH] != 0));
      }
    }, m.ENTRIES = 6, m.PREV_TIME = -6, m.PREV_MIX = -5, m.PREV_SOFTNESS = -4, m.PREV_BEND_DIRECTION = -3, m.PREV_COMPRESS = -2, m.PREV_STRETCH = -1, m.MIX = 1, m.SOFTNESS = 2, m.BEND_DIRECTION = 3, m.COMPRESS = 4, m.STRETCH = 5, m;
  })(n);
  s.IkConstraintTimeline = M;
  var g = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.transformConstraint << 24) + this.transformConstraintIndex;
    }, m.prototype.setFrame = function(A, I, T, O, R, D) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.ROTATE] = T, this.frames[A + m.TRANSLATE] = O, this.frames[A + m.SCALE] = R, this.frames[A + m.SHEAR] = D;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.transformConstraints[this.transformConstraintIndex];
      if (C.active) {
        if (T < P[0]) {
          var k = C.data;
          switch (D) {
            case d.setup:
              C.rotateMix = k.rotateMix, C.translateMix = k.translateMix, C.scaleMix = k.scaleMix, C.shearMix = k.shearMix;
              return;
            case d.first:
              C.rotateMix += (k.rotateMix - C.rotateMix) * R, C.translateMix += (k.translateMix - C.translateMix) * R, C.scaleMix += (k.scaleMix - C.scaleMix) * R, C.shearMix += (k.shearMix - C.shearMix) * R;
          }
          return;
        }
        var U = 0, V = 0, j = 0, Y = 0;
        if (T >= P[P.length - m.ENTRIES]) {
          var X = P.length;
          U = P[X + m.PREV_ROTATE], V = P[X + m.PREV_TRANSLATE], j = P[X + m.PREV_SCALE], Y = P[X + m.PREV_SHEAR];
        } else {
          var _ = e.binarySearch(P, T, m.ENTRIES);
          U = P[_ + m.PREV_ROTATE], V = P[_ + m.PREV_TRANSLATE], j = P[_ + m.PREV_SCALE], Y = P[_ + m.PREV_SHEAR];
          var W = P[_], N = this.getCurvePercent(_ / m.ENTRIES - 1, 1 - (T - W) / (P[_ + m.PREV_TIME] - W));
          U += (P[_ + m.ROTATE] - U) * N, V += (P[_ + m.TRANSLATE] - V) * N, j += (P[_ + m.SCALE] - j) * N, Y += (P[_ + m.SHEAR] - Y) * N;
        }
        if (D == d.setup) {
          var k = C.data;
          C.rotateMix = k.rotateMix + (U - k.rotateMix) * R, C.translateMix = k.translateMix + (V - k.translateMix) * R, C.scaleMix = k.scaleMix + (j - k.scaleMix) * R, C.shearMix = k.shearMix + (Y - k.shearMix) * R;
        } else
          C.rotateMix += (U - C.rotateMix) * R, C.translateMix += (V - C.translateMix) * R, C.scaleMix += (j - C.scaleMix) * R, C.shearMix += (Y - C.shearMix) * R;
      }
    }, m.ENTRIES = 5, m.PREV_TIME = -5, m.PREV_ROTATE = -4, m.PREV_TRANSLATE = -3, m.PREV_SCALE = -2, m.PREV_SHEAR = -1, m.ROTATE = 1, m.TRANSLATE = 2, m.SCALE = 3, m.SHEAR = 4, m;
  })(n);
  s.TransformConstraintTimeline = g;
  var w = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.pathConstraintPosition << 24) + this.pathConstraintIndex;
    }, m.prototype.setFrame = function(A, I, T) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.VALUE] = T;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.pathConstraints[this.pathConstraintIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.position = C.data.position;
              return;
            case d.first:
              C.position += (C.data.position - C.position) * R;
          }
          return;
        }
        var k = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_VALUE];
        else {
          var U = e.binarySearch(P, T, m.ENTRIES);
          k = P[U + m.PREV_VALUE];
          var V = P[U], j = this.getCurvePercent(U / m.ENTRIES - 1, 1 - (T - V) / (P[U + m.PREV_TIME] - V));
          k += (P[U + m.VALUE] - k) * j;
        }
        D == d.setup ? C.position = C.data.position + (k - C.data.position) * R : C.position += (k - C.position) * R;
      }
    }, m.ENTRIES = 2, m.PREV_TIME = -2, m.PREV_VALUE = -1, m.VALUE = 1, m;
  })(n);
  s.PathConstraintPositionTimeline = w;
  var E = (function(S) {
    $(m, S);
    function m(A) {
      return S.call(this, A) || this;
    }
    return m.prototype.getPropertyId = function() {
      return (t.pathConstraintSpacing << 24) + this.pathConstraintIndex;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.pathConstraints[this.pathConstraintIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.spacing = C.data.spacing;
              return;
            case d.first:
              C.spacing += (C.data.spacing - C.spacing) * R;
          }
          return;
        }
        var k = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_VALUE];
        else {
          var U = e.binarySearch(P, T, m.ENTRIES);
          k = P[U + m.PREV_VALUE];
          var V = P[U], j = this.getCurvePercent(U / m.ENTRIES - 1, 1 - (T - V) / (P[U + m.PREV_TIME] - V));
          k += (P[U + m.VALUE] - k) * j;
        }
        D == d.setup ? C.spacing = C.data.spacing + (k - C.data.spacing) * R : C.spacing += (k - C.spacing) * R;
      }
    }, m;
  })(w);
  s.PathConstraintSpacingTimeline = E;
  var x = (function(S) {
    $(m, S);
    function m(A) {
      var I = S.call(this, A) || this;
      return I.frames = s.Utils.newFloatArray(A * m.ENTRIES), I;
    }
    return m.prototype.getPropertyId = function() {
      return (t.pathConstraintMix << 24) + this.pathConstraintIndex;
    }, m.prototype.setFrame = function(A, I, T, O) {
      A *= m.ENTRIES, this.frames[A] = I, this.frames[A + m.ROTATE] = T, this.frames[A + m.TRANSLATE] = O;
    }, m.prototype.apply = function(A, I, T, O, R, D, B) {
      var P = this.frames, C = A.pathConstraints[this.pathConstraintIndex];
      if (C.active) {
        if (T < P[0]) {
          switch (D) {
            case d.setup:
              C.rotateMix = C.data.rotateMix, C.translateMix = C.data.translateMix;
              return;
            case d.first:
              C.rotateMix += (C.data.rotateMix - C.rotateMix) * R, C.translateMix += (C.data.translateMix - C.translateMix) * R;
          }
          return;
        }
        var k = 0, U = 0;
        if (T >= P[P.length - m.ENTRIES])
          k = P[P.length + m.PREV_ROTATE], U = P[P.length + m.PREV_TRANSLATE];
        else {
          var V = e.binarySearch(P, T, m.ENTRIES);
          k = P[V + m.PREV_ROTATE], U = P[V + m.PREV_TRANSLATE];
          var j = P[V], Y = this.getCurvePercent(V / m.ENTRIES - 1, 1 - (T - j) / (P[V + m.PREV_TIME] - j));
          k += (P[V + m.ROTATE] - k) * Y, U += (P[V + m.TRANSLATE] - U) * Y;
        }
        D == d.setup ? (C.rotateMix = C.data.rotateMix + (k - C.data.rotateMix) * R, C.translateMix = C.data.translateMix + (U - C.data.translateMix) * R) : (C.rotateMix += (k - C.rotateMix) * R, C.translateMix += (U - C.translateMix) * R);
      }
    }, m.ENTRIES = 3, m.PREV_TIME = -3, m.PREV_ROTATE = -2, m.PREV_TRANSLATE = -1, m.ROTATE = 1, m.TRANSLATE = 2, m;
  })(n);
  s.PathConstraintMixTimeline = x;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function r(a) {
      this.tracks = new Array(), this.timeScale = 1, this.unkeyedState = 0, this.events = new Array(), this.listeners = new Array(), this.queue = new i(this), this.propertyIDs = new s.IntSet(), this.animationsChanged = !1, this.trackEntryPool = new s.Pool(function() {
        return new d();
      }), this.data = a;
    }
    return r.prototype.update = function(a) {
      a *= this.timeScale;
      for (var f = this.tracks, l = 0, p = f.length; l < p; l++) {
        var u = f[l];
        if (u != null) {
          u.animationLast = u.nextAnimationLast, u.trackLast = u.nextTrackLast;
          var o = a * u.timeScale;
          if (u.delay > 0) {
            if (u.delay -= o, u.delay > 0)
              continue;
            o = -u.delay, u.delay = 0;
          }
          var h = u.next;
          if (h != null) {
            var v = u.trackLast - h.delay;
            if (v >= 0) {
              for (h.delay = 0, h.trackTime += u.timeScale == 0 ? 0 : (v / u.timeScale + a) * h.timeScale, u.trackTime += o, this.setCurrent(l, h, !0); h.mixingFrom != null; )
                h.mixTime += a, h = h.mixingFrom;
              continue;
            }
          } else if (u.trackLast >= u.trackEnd && u.mixingFrom == null) {
            f[l] = null, this.queue.end(u), this.disposeNext(u);
            continue;
          }
          if (u.mixingFrom != null && this.updateMixingFrom(u, a)) {
            var c = u.mixingFrom;
            for (u.mixingFrom = null, c != null && (c.mixingTo = null); c != null; )
              this.queue.end(c), c = c.mixingFrom;
          }
          u.trackTime += o;
        }
      }
      this.queue.drain();
    }, r.prototype.updateMixingFrom = function(a, f) {
      var l = a.mixingFrom;
      if (l == null)
        return !0;
      var p = this.updateMixingFrom(l, f);
      return l.animationLast = l.nextAnimationLast, l.trackLast = l.nextTrackLast, a.mixTime > 0 && a.mixTime >= a.mixDuration ? ((l.totalAlpha == 0 || a.mixDuration == 0) && (a.mixingFrom = l.mixingFrom, l.mixingFrom != null && (l.mixingFrom.mixingTo = a), a.interruptAlpha = l.interruptAlpha, this.queue.end(l)), p) : (l.trackTime += f * l.timeScale, a.mixTime += f, !1);
    }, r.prototype.apply = function(a) {
      if (a == null)
        throw new Error("skeleton cannot be null.");
      this.animationsChanged && this._animationsChanged();
      for (var f = this.events, l = this.tracks, p = !1, u = 0, o = l.length; u < o; u++) {
        var h = l[u];
        if (!(h == null || h.delay > 0)) {
          p = !0;
          var v = u == 0 ? s.MixBlend.first : h.mixBlend, c = h.alpha;
          h.mixingFrom != null ? c *= this.applyMixingFrom(h, a, v) : h.trackTime >= h.trackEnd && h.next == null && (c = 0);
          var y = h.animationLast, M = h.getAnimationTime(), g = h.animation.timelines.length, w = h.animation.timelines;
          if (u == 0 && c == 1 || v == s.MixBlend.add)
            for (var E = 0; E < g; E++) {
              s.Utils.webkit602BugfixHelper(c, v);
              var x = w[E];
              x instanceof s.AttachmentTimeline ? this.applyAttachmentTimeline(x, a, M, v, !0) : x.apply(a, y, M, f, c, v, s.MixDirection.mixIn);
            }
          else {
            var S = h.timelineMode, m = h.timelinesRotation.length == 0;
            m && s.Utils.setArraySize(h.timelinesRotation, g << 1, null);
            for (var A = h.timelinesRotation, E = 0; E < g; E++) {
              var I = w[E], T = S[E] == r.SUBSEQUENT ? v : s.MixBlend.setup;
              I instanceof s.RotateTimeline ? this.applyRotateTimeline(I, a, M, c, T, A, E << 1, m) : I instanceof s.AttachmentTimeline ? this.applyAttachmentTimeline(I, a, M, v, !0) : (s.Utils.webkit602BugfixHelper(c, v), I.apply(a, y, M, f, c, T, s.MixDirection.mixIn));
            }
          }
          this.queueEvents(h, M), f.length = 0, h.nextAnimationLast = M, h.nextTrackLast = h.trackTime;
        }
      }
      for (var O = this.unkeyedState + r.SETUP, R = a.slots, D = 0, B = a.slots.length; D < B; D++) {
        var P = R[D];
        if (P.attachmentState == O) {
          var C = P.data.attachmentName;
          P.setAttachment(C == null ? null : a.getAttachment(P.data.index, C));
        }
      }
      return this.unkeyedState += 2, this.queue.drain(), p;
    }, r.prototype.applyMixingFrom = function(a, f, l) {
      var p = a.mixingFrom;
      p.mixingFrom != null && this.applyMixingFrom(p, f, l);
      var u = 0;
      a.mixDuration == 0 ? (u = 1, l == s.MixBlend.first && (l = s.MixBlend.setup)) : (u = a.mixTime / a.mixDuration, u > 1 && (u = 1), l != s.MixBlend.first && (l = p.mixBlend));
      var o = u < p.eventThreshold ? this.events : null, h = u < p.attachmentThreshold, v = u < p.drawOrderThreshold, c = p.animationLast, y = p.getAnimationTime(), M = p.animation.timelines.length, g = p.animation.timelines, w = p.alpha * a.interruptAlpha, E = w * (1 - u);
      if (l == s.MixBlend.add)
        for (var x = 0; x < M; x++)
          g[x].apply(f, c, y, o, E, l, s.MixDirection.mixOut);
      else {
        var S = p.timelineMode, m = p.timelineHoldMix, A = p.timelinesRotation.length == 0;
        A && s.Utils.setArraySize(p.timelinesRotation, M << 1, null);
        var I = p.timelinesRotation;
        p.totalAlpha = 0;
        for (var x = 0; x < M; x++) {
          var T = g[x], O = s.MixDirection.mixOut, R = void 0, D = 0;
          switch (S[x]) {
            case r.SUBSEQUENT:
              if (!v && T instanceof s.DrawOrderTimeline)
                continue;
              R = l, D = E;
              break;
            case r.FIRST:
              R = s.MixBlend.setup, D = E;
              break;
            case r.HOLD_SUBSEQUENT:
              R = l, D = w;
              break;
            case r.HOLD_FIRST:
              R = s.MixBlend.setup, D = w;
              break;
            default:
              R = s.MixBlend.setup;
              var B = m[x];
              D = w * Math.max(0, 1 - B.mixTime / B.mixDuration);
              break;
          }
          p.totalAlpha += D, T instanceof s.RotateTimeline ? this.applyRotateTimeline(T, f, y, D, R, I, x << 1, A) : T instanceof s.AttachmentTimeline ? this.applyAttachmentTimeline(T, f, y, R, h) : (s.Utils.webkit602BugfixHelper(D, l), v && T instanceof s.DrawOrderTimeline && R == s.MixBlend.setup && (O = s.MixDirection.mixIn), T.apply(f, c, y, o, D, R, O));
        }
      }
      return a.mixDuration > 0 && this.queueEvents(p, y), this.events.length = 0, p.nextAnimationLast = y, p.nextTrackLast = p.trackTime, u;
    }, r.prototype.applyAttachmentTimeline = function(a, f, l, p, u) {
      var o = f.slots[a.slotIndex];
      if (o.bone.active) {
        var h = a.frames;
        if (l < h[0])
          (p == s.MixBlend.setup || p == s.MixBlend.first) && this.setAttachment(f, o, o.data.attachmentName, u);
        else {
          var v;
          l >= h[h.length - 1] ? v = h.length - 1 : v = s.Animation.binarySearch(h, l) - 1, this.setAttachment(f, o, a.attachmentNames[v], u);
        }
        o.attachmentState <= this.unkeyedState && (o.attachmentState = this.unkeyedState + r.SETUP);
      }
    }, r.prototype.setAttachment = function(a, f, l, p) {
      f.setAttachment(l == null ? null : a.getAttachment(f.data.index, l)), p && (f.attachmentState = this.unkeyedState + r.CURRENT);
    }, r.prototype.applyRotateTimeline = function(a, f, l, p, u, o, h, v) {
      if (v && (o[h] = 0), p == 1) {
        a.apply(f, 0, l, null, 1, u, s.MixDirection.mixIn);
        return;
      }
      var c = a, y = c.frames, M = f.bones[c.boneIndex];
      if (M.active) {
        var g = 0, w = 0;
        if (l < y[0])
          switch (u) {
            case s.MixBlend.setup:
              M.rotation = M.data.rotation;
            default:
              return;
            case s.MixBlend.first:
              g = M.rotation, w = M.data.rotation;
          }
        else if (g = u == s.MixBlend.setup ? M.data.rotation : M.rotation, l >= y[y.length - s.RotateTimeline.ENTRIES])
          w = M.data.rotation + y[y.length + s.RotateTimeline.PREV_ROTATION];
        else {
          var E = s.Animation.binarySearch(y, l, s.RotateTimeline.ENTRIES), x = y[E + s.RotateTimeline.PREV_ROTATION], S = y[E], m = c.getCurvePercent((E >> 1) - 1, 1 - (l - S) / (y[E + s.RotateTimeline.PREV_TIME] - S));
          w = y[E + s.RotateTimeline.ROTATION] - x, w -= (16384 - (16384.499999999996 - w / 360 | 0)) * 360, w = x + w * m + M.data.rotation, w -= (16384 - (16384.499999999996 - w / 360 | 0)) * 360;
        }
        var A = 0, I = w - g;
        if (I -= (16384 - (16384.499999999996 - I / 360 | 0)) * 360, I == 0)
          A = o[h];
        else {
          var T = 0, O = 0;
          v ? (T = 0, O = I) : (T = o[h], O = o[h + 1]);
          var R = I > 0, D = T >= 0;
          s.MathUtils.signum(O) != s.MathUtils.signum(I) && Math.abs(O) <= 90 && (Math.abs(T) > 180 && (T += 360 * s.MathUtils.signum(T)), D = R), A = I + T - T % 360, D != R && (A += 360 * s.MathUtils.signum(T)), o[h] = A;
        }
        o[h + 1] = I, g += A * p, M.rotation = g - (16384 - (16384.499999999996 - g / 360 | 0)) * 360;
      }
    }, r.prototype.queueEvents = function(a, f) {
      for (var l = a.animationStart, p = a.animationEnd, u = p - l, o = a.trackLast % u, h = this.events, v = 0, c = h.length; v < c; v++) {
        var y = h[v];
        if (y.time < o)
          break;
        y.time > p || this.queue.event(a, y);
      }
      var M = !1;
      for (a.loop ? M = u == 0 || o > a.trackTime % u : M = f >= p && a.animationLast < p, M && this.queue.complete(a); v < c; v++) {
        var g = h[v];
        g.time < l || this.queue.event(a, h[v]);
      }
    }, r.prototype.clearTracks = function() {
      var a = this.queue.drainDisabled;
      this.queue.drainDisabled = !0;
      for (var f = 0, l = this.tracks.length; f < l; f++)
        this.clearTrack(f);
      this.tracks.length = 0, this.queue.drainDisabled = a, this.queue.drain();
    }, r.prototype.clearTrack = function(a) {
      if (!(a >= this.tracks.length)) {
        var f = this.tracks[a];
        if (f != null) {
          this.queue.end(f), this.disposeNext(f);
          for (var l = f; ; ) {
            var p = l.mixingFrom;
            if (p == null)
              break;
            this.queue.end(p), l.mixingFrom = null, l.mixingTo = null, l = p;
          }
          this.tracks[f.trackIndex] = null, this.queue.drain();
        }
      }
    }, r.prototype.setCurrent = function(a, f, l) {
      var p = this.expandToIndex(a);
      this.tracks[a] = f, p != null && (l && this.queue.interrupt(p), f.mixingFrom = p, p.mixingTo = f, f.mixTime = 0, p.mixingFrom != null && p.mixDuration > 0 && (f.interruptAlpha *= Math.min(1, p.mixTime / p.mixDuration)), p.timelinesRotation.length = 0), this.queue.start(f);
    }, r.prototype.setAnimation = function(a, f, l) {
      var p = this.data.skeletonData.findAnimation(f);
      if (p == null)
        throw new Error("Animation not found: " + f);
      return this.setAnimationWith(a, p, l);
    }, r.prototype.setAnimationWith = function(a, f, l) {
      if (f == null)
        throw new Error("animation cannot be null.");
      var p = !0, u = this.expandToIndex(a);
      u != null && (u.nextTrackLast == -1 ? (this.tracks[a] = u.mixingFrom, this.queue.interrupt(u), this.queue.end(u), this.disposeNext(u), u = u.mixingFrom, p = !1) : this.disposeNext(u));
      var o = this.trackEntry(a, f, l, u);
      return this.setCurrent(a, o, p), this.queue.drain(), o;
    }, r.prototype.addAnimation = function(a, f, l, p) {
      var u = this.data.skeletonData.findAnimation(f);
      if (u == null)
        throw new Error("Animation not found: " + f);
      return this.addAnimationWith(a, u, l, p);
    }, r.prototype.addAnimationWith = function(a, f, l, p) {
      if (f == null)
        throw new Error("animation cannot be null.");
      var u = this.expandToIndex(a);
      if (u != null)
        for (; u.next != null; )
          u = u.next;
      var o = this.trackEntry(a, f, l, u);
      if (u == null)
        this.setCurrent(a, o, !0), this.queue.drain();
      else if (u.next = o, p <= 0) {
        var h = u.animationEnd - u.animationStart;
        h != 0 ? (u.loop ? p += h * (1 + (u.trackTime / h | 0)) : p += Math.max(h, u.trackTime), p -= this.data.getMix(u.animation, f)) : p = u.trackTime;
      }
      return o.delay = p, o;
    }, r.prototype.setEmptyAnimation = function(a, f) {
      var l = this.setAnimationWith(a, r.emptyAnimation, !1);
      return l.mixDuration = f, l.trackEnd = f, l;
    }, r.prototype.addEmptyAnimation = function(a, f, l) {
      l <= 0 && (l -= f);
      var p = this.addAnimationWith(a, r.emptyAnimation, !1, l);
      return p.mixDuration = f, p.trackEnd = f, p;
    }, r.prototype.setEmptyAnimations = function(a) {
      var f = this.queue.drainDisabled;
      this.queue.drainDisabled = !0;
      for (var l = 0, p = this.tracks.length; l < p; l++) {
        var u = this.tracks[l];
        u != null && this.setEmptyAnimation(u.trackIndex, a);
      }
      this.queue.drainDisabled = f, this.queue.drain();
    }, r.prototype.expandToIndex = function(a) {
      return a < this.tracks.length ? this.tracks[a] : (s.Utils.ensureArrayCapacity(this.tracks, a + 1, null), this.tracks.length = a + 1, null);
    }, r.prototype.trackEntry = function(a, f, l, p) {
      var u = this.trackEntryPool.obtain();
      return u.trackIndex = a, u.animation = f, u.loop = l, u.holdPrevious = !1, u.eventThreshold = 0, u.attachmentThreshold = 0, u.drawOrderThreshold = 0, u.animationStart = 0, u.animationEnd = f.duration, u.animationLast = -1, u.nextAnimationLast = -1, u.delay = 0, u.trackTime = 0, u.trackLast = -1, u.nextTrackLast = -1, u.trackEnd = Number.MAX_VALUE, u.timeScale = 1, u.alpha = 1, u.interruptAlpha = 1, u.mixTime = 0, u.mixDuration = p == null ? 0 : this.data.getMix(p.animation, f), u.mixBlend = s.MixBlend.replace, u;
    }, r.prototype.disposeNext = function(a) {
      for (var f = a.next; f != null; )
        this.queue.dispose(f), f = f.next;
      a.next = null;
    }, r.prototype._animationsChanged = function() {
      this.animationsChanged = !1, this.propertyIDs.clear();
      for (var a = 0, f = this.tracks.length; a < f; a++) {
        var l = this.tracks[a];
        if (l != null) {
          for (; l.mixingFrom != null; )
            l = l.mixingFrom;
          do
            (l.mixingFrom == null || l.mixBlend != s.MixBlend.add) && this.computeHold(l), l = l.mixingTo;
          while (l != null);
        }
      }
    }, r.prototype.computeHold = function(a) {
      var f = a.mixingTo, l = a.animation.timelines, p = a.animation.timelines.length, u = s.Utils.setArraySize(a.timelineMode, p);
      a.timelineHoldMix.length = 0;
      var o = s.Utils.setArraySize(a.timelineHoldMix, p), h = this.propertyIDs;
      if (f != null && f.holdPrevious) {
        for (var v = 0; v < p; v++)
          u[v] = h.add(l[v].getPropertyId()) ? r.HOLD_FIRST : r.HOLD_SUBSEQUENT;
        return;
      }
      t: for (var v = 0; v < p; v++) {
        var c = l[v], y = c.getPropertyId();
        if (!h.add(y))
          u[v] = r.SUBSEQUENT;
        else if (f == null || c instanceof s.AttachmentTimeline || c instanceof s.DrawOrderTimeline || c instanceof s.EventTimeline || !f.animation.hasTimeline(y))
          u[v] = r.FIRST;
        else {
          for (var M = f.mixingTo; M != null; M = M.mixingTo)
            if (!M.animation.hasTimeline(y)) {
              if (a.mixDuration > 0) {
                u[v] = r.HOLD_MIX, o[v] = M;
                continue t;
              }
              break;
            }
          u[v] = r.HOLD_FIRST;
        }
      }
    }, r.prototype.getCurrent = function(a) {
      return a >= this.tracks.length ? null : this.tracks[a];
    }, r.prototype.addListener = function(a) {
      if (a == null)
        throw new Error("listener cannot be null.");
      this.listeners.push(a);
    }, r.prototype.removeListener = function(a) {
      var f = this.listeners.indexOf(a);
      f >= 0 && this.listeners.splice(f, 1);
    }, r.prototype.clearListeners = function() {
      this.listeners.length = 0;
    }, r.prototype.clearListenerNotifications = function() {
      this.queue.clear();
    }, r.emptyAnimation = new s.Animation("<empty>", [], 0), r.SUBSEQUENT = 0, r.FIRST = 1, r.HOLD_SUBSEQUENT = 2, r.HOLD_FIRST = 3, r.HOLD_MIX = 4, r.SETUP = 1, r.CURRENT = 2, r;
  })();
  s.AnimationState = e;
  var d = (function() {
    function r() {
      this.mixBlend = s.MixBlend.replace, this.timelineMode = new Array(), this.timelineHoldMix = new Array(), this.timelinesRotation = new Array();
    }
    return r.prototype.reset = function() {
      this.next = null, this.mixingFrom = null, this.mixingTo = null, this.animation = null, this.listener = null, this.timelineMode.length = 0, this.timelineHoldMix.length = 0, this.timelinesRotation.length = 0;
    }, r.prototype.getAnimationTime = function() {
      if (this.loop) {
        var a = this.animationEnd - this.animationStart;
        return a == 0 ? this.animationStart : this.trackTime % a + this.animationStart;
      }
      return Math.min(this.trackTime + this.animationStart, this.animationEnd);
    }, r.prototype.setAnimationLast = function(a) {
      this.animationLast = a, this.nextAnimationLast = a;
    }, r.prototype.isComplete = function() {
      return this.trackTime >= this.animationEnd - this.animationStart;
    }, r.prototype.resetRotationDirections = function() {
      this.timelinesRotation.length = 0;
    }, r;
  })();
  s.TrackEntry = d;
  var i = (function() {
    function r(a) {
      this.objects = [], this.drainDisabled = !1, this.animState = a;
    }
    return r.prototype.start = function(a) {
      this.objects.push(t.start), this.objects.push(a), this.animState.animationsChanged = !0;
    }, r.prototype.interrupt = function(a) {
      this.objects.push(t.interrupt), this.objects.push(a);
    }, r.prototype.end = function(a) {
      this.objects.push(t.end), this.objects.push(a), this.animState.animationsChanged = !0;
    }, r.prototype.dispose = function(a) {
      this.objects.push(t.dispose), this.objects.push(a);
    }, r.prototype.complete = function(a) {
      this.objects.push(t.complete), this.objects.push(a);
    }, r.prototype.event = function(a, f) {
      this.objects.push(t.event), this.objects.push(a), this.objects.push(f);
    }, r.prototype.drain = function() {
      if (!this.drainDisabled) {
        this.drainDisabled = !0;
        for (var a = this.objects, f = this.animState.listeners, l = 0; l < a.length; l += 2) {
          var p = a[l], u = a[l + 1];
          switch (p) {
            case t.start:
              u.listener != null && u.listener.start && u.listener.start(u);
              for (var o = 0; o < f.length; o++)
                f[o].start && f[o].start(u);
              break;
            case t.interrupt:
              u.listener != null && u.listener.interrupt && u.listener.interrupt(u);
              for (var o = 0; o < f.length; o++)
                f[o].interrupt && f[o].interrupt(u);
              break;
            case t.end:
              u.listener != null && u.listener.end && u.listener.end(u);
              for (var o = 0; o < f.length; o++)
                f[o].end && f[o].end(u);
            case t.dispose:
              u.listener != null && u.listener.dispose && u.listener.dispose(u);
              for (var o = 0; o < f.length; o++)
                f[o].dispose && f[o].dispose(u);
              this.animState.trackEntryPool.free(u);
              break;
            case t.complete:
              u.listener != null && u.listener.complete && u.listener.complete(u);
              for (var o = 0; o < f.length; o++)
                f[o].complete && f[o].complete(u);
              break;
            case t.event:
              var h = a[l++ + 2];
              u.listener != null && u.listener.event && u.listener.event(u, h);
              for (var o = 0; o < f.length; o++)
                f[o].event && f[o].event(u, h);
              break;
          }
        }
        this.clear(), this.drainDisabled = !1;
      }
    }, r.prototype.clear = function() {
      this.objects.length = 0;
    }, r;
  })();
  s.EventQueue = i;
  var t;
  (function(r) {
    r[r.start = 0] = "start", r[r.interrupt = 1] = "interrupt", r[r.end = 2] = "end", r[r.dispose = 3] = "dispose", r[r.complete = 4] = "complete", r[r.event = 5] = "event";
  })(t = s.EventType || (s.EventType = {}));
  var n = (function() {
    function r() {
    }
    return r.prototype.start = function(a) {
    }, r.prototype.interrupt = function(a) {
    }, r.prototype.end = function(a) {
    }, r.prototype.dispose = function(a) {
    }, r.prototype.complete = function(a) {
    }, r.prototype.event = function(a, f) {
    }, r;
  })();
  s.AnimationStateAdapter = n;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i) {
      if (this.animationToMixTime = {}, this.defaultMix = 0, i == null)
        throw new Error("skeletonData cannot be null.");
      this.skeletonData = i;
    }
    return d.prototype.setMix = function(i, t, n) {
      var r = this.skeletonData.findAnimation(i);
      if (r == null)
        throw new Error("Animation not found: " + i);
      var a = this.skeletonData.findAnimation(t);
      if (a == null)
        throw new Error("Animation not found: " + t);
      this.setMixWith(r, a, n);
    }, d.prototype.setMixWith = function(i, t, n) {
      if (i == null)
        throw new Error("from cannot be null.");
      if (t == null)
        throw new Error("to cannot be null.");
      var r = i.name + "." + t.name;
      this.animationToMixTime[r] = n;
    }, d.prototype.getMix = function(i, t) {
      var n = i.name + "." + t.name, r = this.animationToMixTime[n];
      return r === void 0 ? this.defaultMix : r;
    }, d;
  })();
  s.AnimationStateData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      t === void 0 && (t = ""), this.assets = {}, this.errors = {}, this.toLoad = 0, this.loaded = 0, this.rawDataUris = {}, this.textureLoader = i, this.pathPrefix = t;
    }
    return d.prototype.downloadText = function(i, t, n) {
      var r = new XMLHttpRequest();
      r.overrideMimeType("text/html"), this.rawDataUris[i] && (i = this.rawDataUris[i]), r.open("GET", i, !0), r.onload = function() {
        r.status == 200 ? t(r.responseText) : n(r.status, r.responseText);
      }, r.onerror = function() {
        console.log("Error downloading: " + i), n(r.status, r.responseText);
      }, r.send();
    }, d.prototype.downloadBinary = function(i, t, n) {
      var r = new XMLHttpRequest();
      this.rawDataUris[i] && (i = this.rawDataUris[i]), r.open("GET", i, !0), r.responseType = "arraybuffer", r.onload = function() {
        r.status == 200 ? t(new Uint8Array(r.response)) : n(r.status, r.responseText);
      }, r.onerror = function() {
        n(r.status, r.responseText);
      }, r.send();
    }, d.prototype.setRawDataURI = function(i, t) {
      this.rawDataUris[this.pathPrefix + i] = t;
    }, d.prototype.loadBinary = function(i, t, n) {
      var r = this;
      t === void 0 && (t = null), n === void 0 && (n = null), i = this.pathPrefix + i, this.toLoad++, this.downloadBinary(i, function(a) {
        r.assets[i] = a, t && t(i, a), r.toLoad--, r.loaded++;
      }, function(a, f) {
        r.errors[i] = "Couldn't load binary " + i + ": status " + status + ", " + f, n && n(i, "Couldn't load binary " + i + ": status " + status + ", " + f), r.toLoad--, r.loaded++;
      });
    }, d.prototype.loadText = function(i, t, n) {
      var r = this;
      t === void 0 && (t = null), n === void 0 && (n = null), i = this.pathPrefix + i, this.toLoad++, this.downloadText(i, function(a) {
        r.assets[i] = a, t && t(i, a), r.toLoad--, r.loaded++;
      }, function(a, f) {
        r.errors[i] = "Couldn't load text " + i + ": status " + status + ", " + f, n && n(i, "Couldn't load text " + i + ": status " + status + ", " + f), r.toLoad--, r.loaded++;
      });
    }, d.prototype.loadTexture = function(i, t, n) {
      var r = this;
      t === void 0 && (t = null), n === void 0 && (n = null), i = this.pathPrefix + i;
      var a = i;
      this.toLoad++;
      var f = new Image();
      f.crossOrigin = "anonymous", f.onload = function(l) {
        var p = r.textureLoader(f);
        r.assets[a] = p, r.toLoad--, r.loaded++, t && t(i, f);
      }, f.onerror = function(l) {
        r.errors[i] = "Couldn't load image " + i, r.toLoad--, r.loaded++, n && n(i, "Couldn't load image " + i);
      }, this.rawDataUris[i] && (i = this.rawDataUris[i]), f.src = i;
    }, d.prototype.loadTextureAtlas = function(i, t, n) {
      var r = this;
      t === void 0 && (t = null), n === void 0 && (n = null);
      var a = i.lastIndexOf("/") >= 0 ? i.substring(0, i.lastIndexOf("/")) : "";
      i = this.pathPrefix + i, this.toLoad++, this.downloadText(i, function(f) {
        var l = { count: 0 }, p = new Array();
        try {
          var u = new s.TextureAtlas(f, function(M) {
            p.push(a == "" ? M : a + "/" + M);
            var g = document.createElement("img");
            return g.width = 16, g.height = 16, new s.FakeTexture(g);
          });
        } catch (M) {
          var o = M;
          r.errors[i] = "Couldn't load texture atlas " + i + ": " + o.message, n && n(i, "Couldn't load texture atlas " + i + ": " + o.message), r.toLoad--, r.loaded++;
          return;
        }
        for (var h = function(M) {
          var g = !1;
          r.loadTexture(M, function(w, E) {
            if (l.count++, l.count == p.length)
              if (g)
                r.errors[i] = "Couldn't load texture atlas page " + w + "} of atlas " + i, n && n(i, "Couldn't load texture atlas page " + w + " of atlas " + i), r.toLoad--, r.loaded++;
              else
                try {
                  var x = new s.TextureAtlas(f, function(m) {
                    return r.get(a == "" ? m : a + "/" + m);
                  });
                  r.assets[i] = x, t && t(i, x), r.toLoad--, r.loaded++;
                } catch (m) {
                  var S = m;
                  r.errors[i] = "Couldn't load texture atlas " + i + ": " + S.message, n && n(i, "Couldn't load texture atlas " + i + ": " + S.message), r.toLoad--, r.loaded++;
                }
          }, function(w, E) {
            g = !0, l.count++, l.count == p.length && (r.errors[i] = "Couldn't load texture atlas page " + w + "} of atlas " + i, n && n(i, "Couldn't load texture atlas page " + w + " of atlas " + i), r.toLoad--, r.loaded++);
          });
        }, v = 0, c = p; v < c.length; v++) {
          var y = c[v];
          h(y);
        }
      }, function(f, l) {
        r.errors[i] = "Couldn't load texture atlas " + i + ": status " + status + ", " + l, n && n(i, "Couldn't load texture atlas " + i + ": status " + status + ", " + l), r.toLoad--, r.loaded++;
      });
    }, d.prototype.get = function(i) {
      return i = this.pathPrefix + i, this.assets[i];
    }, d.prototype.remove = function(i) {
      i = this.pathPrefix + i;
      var t = this.assets[i];
      t.dispose && t.dispose(), this.assets[i] = null;
    }, d.prototype.removeAll = function() {
      for (var i in this.assets) {
        var t = this.assets[i];
        t.dispose && t.dispose();
      }
      this.assets = {};
    }, d.prototype.isLoadingComplete = function() {
      return this.toLoad == 0;
    }, d.prototype.getToLoad = function() {
      return this.toLoad;
    }, d.prototype.getLoaded = function() {
      return this.loaded;
    }, d.prototype.dispose = function() {
      this.removeAll();
    }, d.prototype.hasErrors = function() {
      return Object.keys(this.errors).length > 0;
    }, d.prototype.getErrors = function() {
      return this.errors;
    }, d;
  })();
  s.AssetManager = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i) {
      this.atlas = i;
    }
    return d.prototype.newRegionAttachment = function(i, t, n) {
      var r = this.atlas.findRegion(n);
      if (r == null)
        throw new Error("Region not found in atlas: " + n + " (region attachment: " + t + ")");
      r.renderObject = r;
      var a = new s.RegionAttachment(t);
      return a.setRegion(r), a;
    }, d.prototype.newMeshAttachment = function(i, t, n) {
      var r = this.atlas.findRegion(n);
      if (r == null)
        throw new Error("Region not found in atlas: " + n + " (mesh attachment: " + t + ")");
      r.renderObject = r;
      var a = new s.MeshAttachment(t);
      return a.region = r, a;
    }, d.prototype.newBoundingBoxAttachment = function(i, t) {
      return new s.BoundingBoxAttachment(t);
    }, d.prototype.newPathAttachment = function(i, t) {
      return new s.PathAttachment(t);
    }, d.prototype.newPointAttachment = function(i, t) {
      return new s.PointAttachment(t);
    }, d.prototype.newClippingAttachment = function(i, t) {
      return new s.ClippingAttachment(t);
    }, d;
  })();
  s.AtlasAttachmentLoader = e;
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    e[e.Normal = 0] = "Normal", e[e.Additive = 1] = "Additive", e[e.Multiply = 2] = "Multiply", e[e.Screen = 3] = "Screen";
  })(s.BlendMode || (s.BlendMode = {}));
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t, n) {
      if (this.children = new Array(), this.x = 0, this.y = 0, this.rotation = 0, this.scaleX = 0, this.scaleY = 0, this.shearX = 0, this.shearY = 0, this.ax = 0, this.ay = 0, this.arotation = 0, this.ascaleX = 0, this.ascaleY = 0, this.ashearX = 0, this.ashearY = 0, this.appliedValid = !1, this.a = 0, this.b = 0, this.c = 0, this.d = 0, this.worldY = 0, this.worldX = 0, this.sorted = !1, this.active = !1, i == null)
        throw new Error("data cannot be null.");
      if (t == null)
        throw new Error("skeleton cannot be null.");
      this.data = i, this.skeleton = t, this.parent = n, this.setToSetupPose();
    }
    return d.prototype.isActive = function() {
      return this.active;
    }, d.prototype.update = function() {
      this.updateWorldTransformWith(this.x, this.y, this.rotation, this.scaleX, this.scaleY, this.shearX, this.shearY);
    }, d.prototype.updateWorldTransform = function() {
      this.updateWorldTransformWith(this.x, this.y, this.rotation, this.scaleX, this.scaleY, this.shearX, this.shearY);
    }, d.prototype.updateWorldTransformWith = function(i, t, n, r, a, f, l) {
      this.ax = i, this.ay = t, this.arotation = n, this.ascaleX = r, this.ascaleY = a, this.ashearX = f, this.ashearY = l, this.appliedValid = !0;
      var p = this.parent;
      if (p == null) {
        var u = this.skeleton, o = n + 90 + l, h = u.scaleX, v = u.scaleY;
        this.a = s.MathUtils.cosDeg(n + f) * r * h, this.b = s.MathUtils.cosDeg(o) * a * h, this.c = s.MathUtils.sinDeg(n + f) * r * v, this.d = s.MathUtils.sinDeg(o) * a * v, this.worldX = i * h + u.x, this.worldY = t * v + u.y;
        return;
      }
      var c = p.a, y = p.b, M = p.c, g = p.d;
      switch (this.worldX = c * i + y * t + p.worldX, this.worldY = M * i + g * t + p.worldY, this.data.transformMode) {
        case s.TransformMode.Normal: {
          var o = n + 90 + l, w = s.MathUtils.cosDeg(n + f) * r, E = s.MathUtils.cosDeg(o) * a, x = s.MathUtils.sinDeg(n + f) * r, S = s.MathUtils.sinDeg(o) * a;
          this.a = c * w + y * x, this.b = c * E + y * S, this.c = M * w + g * x, this.d = M * E + g * S;
          return;
        }
        case s.TransformMode.OnlyTranslation: {
          var o = n + 90 + l;
          this.a = s.MathUtils.cosDeg(n + f) * r, this.b = s.MathUtils.cosDeg(o) * a, this.c = s.MathUtils.sinDeg(n + f) * r, this.d = s.MathUtils.sinDeg(o) * a;
          break;
        }
        case s.TransformMode.NoRotationOrReflection: {
          var m = c * c + M * M, A = 0;
          m > 1e-4 ? (m = Math.abs(c * g - y * M) / m, c /= this.skeleton.scaleX, M /= this.skeleton.scaleY, y = M * m, g = c * m, A = Math.atan2(M, c) * s.MathUtils.radDeg) : (c = 0, M = 0, A = 90 - Math.atan2(g, y) * s.MathUtils.radDeg);
          var I = n + f - A, T = n + l - A + 90, w = s.MathUtils.cosDeg(I) * r, E = s.MathUtils.cosDeg(T) * a, x = s.MathUtils.sinDeg(I) * r, S = s.MathUtils.sinDeg(T) * a;
          this.a = c * w - y * x, this.b = c * E - y * S, this.c = M * w + g * x, this.d = M * E + g * S;
          break;
        }
        case s.TransformMode.NoScale:
        case s.TransformMode.NoScaleOrReflection: {
          var O = s.MathUtils.cosDeg(n), R = s.MathUtils.sinDeg(n), D = (c * O + y * R) / this.skeleton.scaleX, B = (M * O + g * R) / this.skeleton.scaleY, m = Math.sqrt(D * D + B * B);
          m > 1e-5 && (m = 1 / m), D *= m, B *= m, m = Math.sqrt(D * D + B * B), this.data.transformMode == s.TransformMode.NoScale && c * g - y * M < 0 != (this.skeleton.scaleX < 0 != this.skeleton.scaleY < 0) && (m = -m);
          var P = Math.PI / 2 + Math.atan2(B, D), C = Math.cos(P) * m, k = Math.sin(P) * m, w = s.MathUtils.cosDeg(f) * r, E = s.MathUtils.cosDeg(90 + l) * a, x = s.MathUtils.sinDeg(f) * r, S = s.MathUtils.sinDeg(90 + l) * a;
          this.a = D * w + C * x, this.b = D * E + C * S, this.c = B * w + k * x, this.d = B * E + k * S;
          break;
        }
      }
      this.a *= this.skeleton.scaleX, this.b *= this.skeleton.scaleX, this.c *= this.skeleton.scaleY, this.d *= this.skeleton.scaleY;
    }, d.prototype.setToSetupPose = function() {
      var i = this.data;
      this.x = i.x, this.y = i.y, this.rotation = i.rotation, this.scaleX = i.scaleX, this.scaleY = i.scaleY, this.shearX = i.shearX, this.shearY = i.shearY;
    }, d.prototype.getWorldRotationX = function() {
      return Math.atan2(this.c, this.a) * s.MathUtils.radDeg;
    }, d.prototype.getWorldRotationY = function() {
      return Math.atan2(this.d, this.b) * s.MathUtils.radDeg;
    }, d.prototype.getWorldScaleX = function() {
      return Math.sqrt(this.a * this.a + this.c * this.c);
    }, d.prototype.getWorldScaleY = function() {
      return Math.sqrt(this.b * this.b + this.d * this.d);
    }, d.prototype.updateAppliedTransform = function() {
      this.appliedValid = !0;
      var i = this.parent;
      if (i == null) {
        this.ax = this.worldX, this.ay = this.worldY, this.arotation = Math.atan2(this.c, this.a) * s.MathUtils.radDeg, this.ascaleX = Math.sqrt(this.a * this.a + this.c * this.c), this.ascaleY = Math.sqrt(this.b * this.b + this.d * this.d), this.ashearX = 0, this.ashearY = Math.atan2(this.a * this.b + this.c * this.d, this.a * this.d - this.b * this.c) * s.MathUtils.radDeg;
        return;
      }
      var t = i.a, n = i.b, r = i.c, a = i.d, f = 1 / (t * a - n * r), l = this.worldX - i.worldX, p = this.worldY - i.worldY;
      this.ax = l * a * f - p * n * f, this.ay = p * t * f - l * r * f;
      var u = f * a, o = f * t, h = f * n, v = f * r, c = u * this.a - h * this.c, y = u * this.b - h * this.d, M = o * this.c - v * this.a, g = o * this.d - v * this.b;
      if (this.ashearX = 0, this.ascaleX = Math.sqrt(c * c + M * M), this.ascaleX > 1e-4) {
        var w = c * g - y * M;
        this.ascaleY = w / this.ascaleX, this.ashearY = Math.atan2(c * y + M * g, w) * s.MathUtils.radDeg, this.arotation = Math.atan2(M, c) * s.MathUtils.radDeg;
      } else
        this.ascaleX = 0, this.ascaleY = Math.sqrt(y * y + g * g), this.ashearY = 0, this.arotation = 90 - Math.atan2(g, y) * s.MathUtils.radDeg;
    }, d.prototype.worldToLocal = function(i) {
      var t = this.a, n = this.b, r = this.c, a = this.d, f = 1 / (t * a - n * r), l = i.x - this.worldX, p = i.y - this.worldY;
      return i.x = l * a * f - p * n * f, i.y = p * t * f - l * r * f, i;
    }, d.prototype.localToWorld = function(i) {
      var t = i.x, n = i.y;
      return i.x = t * this.a + n * this.b + this.worldX, i.y = t * this.c + n * this.d + this.worldY, i;
    }, d.prototype.worldToLocalRotation = function(i) {
      var t = s.MathUtils.sinDeg(i), n = s.MathUtils.cosDeg(i);
      return Math.atan2(this.a * t - this.c * n, this.d * n - this.b * t) * s.MathUtils.radDeg + this.rotation - this.shearX;
    }, d.prototype.localToWorldRotation = function(i) {
      i -= this.rotation - this.shearX;
      var t = s.MathUtils.sinDeg(i), n = s.MathUtils.cosDeg(i);
      return Math.atan2(n * this.c + t * this.d, n * this.a + t * this.b) * s.MathUtils.radDeg;
    }, d.prototype.rotateWorld = function(i) {
      var t = this.a, n = this.b, r = this.c, a = this.d, f = s.MathUtils.cosDeg(i), l = s.MathUtils.sinDeg(i);
      this.a = f * t - l * r, this.b = f * n - l * a, this.c = l * t + f * r, this.d = l * n + f * a, this.appliedValid = !1;
    }, d;
  })();
  s.Bone = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function i(t, n, r) {
      if (this.x = 0, this.y = 0, this.rotation = 0, this.scaleX = 1, this.scaleY = 1, this.shearX = 0, this.shearY = 0, this.transformMode = d.Normal, this.skinRequired = !1, this.color = new s.Color(), t < 0)
        throw new Error("index must be >= 0.");
      if (n == null)
        throw new Error("name cannot be null.");
      this.index = t, this.name = n, this.parent = r;
    }
    return i;
  })();
  s.BoneData = e;
  var d;
  (function(i) {
    i[i.Normal = 0] = "Normal", i[i.OnlyTranslation = 1] = "OnlyTranslation", i[i.NoRotationOrReflection = 2] = "NoRotationOrReflection", i[i.NoScale = 3] = "NoScale", i[i.NoScaleOrReflection = 4] = "NoScaleOrReflection";
  })(d = s.TransformMode || (s.TransformMode = {}));
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function d(i, t, n) {
      this.name = i, this.order = t, this.skinRequired = n;
    }
    return d;
  })();
  s.ConstraintData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function d(i, t) {
      if (t == null)
        throw new Error("data cannot be null.");
      this.time = i, this.data = t;
    }
    return d;
  })();
  s.Event = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function d(i) {
      this.name = i;
    }
    return d;
  })();
  s.EventData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      if (this.bendDirection = 0, this.compress = !1, this.stretch = !1, this.mix = 1, this.softness = 0, this.active = !1, i == null)
        throw new Error("data cannot be null.");
      if (t == null)
        throw new Error("skeleton cannot be null.");
      this.data = i, this.mix = i.mix, this.softness = i.softness, this.bendDirection = i.bendDirection, this.compress = i.compress, this.stretch = i.stretch, this.bones = new Array();
      for (var n = 0; n < i.bones.length; n++)
        this.bones.push(t.findBone(i.bones[n].name));
      this.target = t.findBone(i.target.name);
    }
    return d.prototype.isActive = function() {
      return this.active;
    }, d.prototype.apply = function() {
      this.update();
    }, d.prototype.update = function() {
      var i = this.target, t = this.bones;
      switch (t.length) {
        case 1:
          this.apply1(t[0], i.worldX, i.worldY, this.compress, this.stretch, this.data.uniform, this.mix);
          break;
        case 2:
          this.apply2(t[0], t[1], i.worldX, i.worldY, this.bendDirection, this.stretch, this.softness, this.mix);
          break;
      }
    }, d.prototype.apply1 = function(i, t, n, r, a, f, l) {
      i.appliedValid || i.updateAppliedTransform();
      var p = i.parent, u = p.a, o = p.b, h = p.c, v = p.d, c = -i.ashearX - i.arotation, y = 0, M = 0;
      switch (i.data.transformMode) {
        case s.TransformMode.OnlyTranslation:
          y = t - i.worldX, M = n - i.worldY;
          break;
        case s.TransformMode.NoRotationOrReflection:
          var g = Math.abs(u * v - o * h) / (u * u + h * h), w = u / i.skeleton.scaleX, E = h / i.skeleton.scaleY;
          o = -E * g * i.skeleton.scaleX, v = w * g * i.skeleton.scaleY, c += Math.atan2(E, w) * s.MathUtils.radDeg;
        default:
          var x = t - p.worldX, S = n - p.worldY, m = u * v - o * h;
          y = (x * v - S * o) / m - i.ax, M = (S * u - x * h) / m - i.ay;
      }
      c += Math.atan2(M, y) * s.MathUtils.radDeg, i.ascaleX < 0 && (c += 180), c > 180 ? c -= 360 : c < -180 && (c += 360);
      var A = i.ascaleX, I = i.ascaleY;
      if (r || a) {
        switch (i.data.transformMode) {
          case s.TransformMode.NoScale:
          case s.TransformMode.NoScaleOrReflection:
            y = t - i.worldX, M = n - i.worldY;
        }
        var T = i.data.length * A, O = Math.sqrt(y * y + M * M);
        if (r && O < T || a && O > T && T > 1e-4) {
          var g = (O / T - 1) * l + 1;
          A *= g, f && (I *= g);
        }
      }
      i.updateWorldTransformWith(i.ax, i.ay, i.arotation + c * l, A, I, i.ashearX, i.ashearY);
    }, d.prototype.apply2 = function(i, t, n, r, a, f, l, p) {
      if (p == 0) {
        t.updateWorldTransform();
        return;
      }
      i.appliedValid || i.updateAppliedTransform(), t.appliedValid || t.updateAppliedTransform();
      var u = i.ax, o = i.ay, h = i.ascaleX, v = h, c = i.ascaleY, y = t.ascaleX, M = 0, g = 0, w = 0;
      h < 0 ? (h = -h, M = 180, w = -1) : (M = 0, w = 1), c < 0 && (c = -c, w = -w), y < 0 ? (y = -y, g = 180) : g = 0;
      var E = t.ax, x = 0, S = 0, m = 0, A = i.a, I = i.b, T = i.c, O = i.d, R = Math.abs(h - c) <= 1e-4;
      R ? (x = t.ay, S = A * E + I * x + i.worldX, m = T * E + O * x + i.worldY) : (x = 0, S = A * E + i.worldX, m = T * E + i.worldY);
      var D = i.parent;
      A = D.a, I = D.b, T = D.c, O = D.d;
      var B = 1 / (A * O - I * T), P = S - D.worldX, C = m - D.worldY, k = (P * O - C * I) * B - u, U = (C * A - P * T) * B - o, V = Math.sqrt(k * k + U * U), j = t.data.length * y, Y, X;
      if (V < 1e-4) {
        this.apply1(i, n, r, !1, f, !1, p), t.updateWorldTransformWith(E, x, 0, t.ascaleX, t.ascaleY, t.ashearX, t.ashearY);
        return;
      }
      P = n - D.worldX, C = r - D.worldY;
      var _ = (P * O - C * I) * B - u, W = (C * A - P * T) * B - o, N = _ * _ + W * W;
      if (l != 0) {
        l *= h * (y + 1) / 2;
        var L = Math.sqrt(N), G = L - V - j * h + l;
        if (G > 0) {
          var z = Math.min(1, G / (l * 2)) - 1;
          z = (G - l * (1 - z * z)) / L, _ -= z * _, W -= z * W, N = _ * _ + W * W;
        }
      }
      t: if (R) {
        j *= h;
        var Z = (N - V * V - j * j) / (2 * V * j);
        Z < -1 ? Z = -1 : Z > 1 && (Z = 1, f && (v *= (Math.sqrt(N) / (V + j) - 1) * p + 1)), X = Math.acos(Z) * a, A = V + j * Z, I = j * Math.sin(X), Y = Math.atan2(W * A - _ * I, _ * A + W * I);
      } else {
        A = h * j, I = c * j;
        var q = A * A, Q = I * I, tt = Math.atan2(W, _);
        T = Q * V * V + q * N - q * Q;
        var J = -2 * Q * V, at = Q - q;
        if (O = J * J - 4 * at * T, O >= 0) {
          var nt = Math.sqrt(O);
          J < 0 && (nt = -nt), nt = -(J + nt) / 2;
          var ft = nt / at, dt = T / nt, st = Math.abs(ft) < Math.abs(dt) ? ft : dt;
          if (st * st <= N) {
            C = Math.sqrt(N - st * st) * a, Y = tt - Math.atan2(C, st), X = Math.atan2(C / c, (st - V) / h);
            break t;
          }
        }
        var vt = s.MathUtils.PI, ot = V - A, lt = ot * ot, rt = 0, kt = 0, gt = V + A, Wt = gt * gt, xt = 0;
        T = -A * V / (q - Q), T >= -1 && T <= 1 && (T = Math.acos(T), P = A * Math.cos(T) + V, C = I * Math.sin(T), O = P * P + C * C, O < lt && (vt = T, lt = O, ot = P, rt = C), O > Wt && (kt = T, Wt = O, gt = P, xt = C)), N <= (lt + Wt) / 2 ? (Y = tt - Math.atan2(rt * a, ot), X = vt * a) : (Y = tt - Math.atan2(xt * a, gt), X = kt * a);
      }
      var Tt = Math.atan2(x, E) * w, Mt = i.arotation;
      Y = (Y - Tt) * s.MathUtils.radDeg + M - Mt, Y > 180 ? Y -= 360 : Y < -180 && (Y += 360), i.updateWorldTransformWith(u, o, Mt + Y * p, v, i.ascaleY, 0, 0), Mt = t.arotation, X = ((X + Tt) * s.MathUtils.radDeg - t.ashearX) * w + g - Mt, X > 180 ? X -= 360 : X < -180 && (X += 360), t.updateWorldTransformWith(E, x, Mt + X * p, t.ascaleX, t.ascaleY, t.ashearX, t.ashearY);
    }, d;
  })();
  s.IkConstraint = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t, 0, !1) || this;
      return n.bones = new Array(), n.bendDirection = 1, n.compress = !1, n.stretch = !1, n.uniform = !1, n.mix = 1, n.softness = 0, n;
    }
    return i;
  })(s.ConstraintData);
  s.IkConstraintData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      if (this.position = 0, this.spacing = 0, this.rotateMix = 0, this.translateMix = 0, this.spaces = new Array(), this.positions = new Array(), this.world = new Array(), this.curves = new Array(), this.lengths = new Array(), this.segments = new Array(), this.active = !1, i == null)
        throw new Error("data cannot be null.");
      if (t == null)
        throw new Error("skeleton cannot be null.");
      this.data = i, this.bones = new Array();
      for (var n = 0, r = i.bones.length; n < r; n++)
        this.bones.push(t.findBone(i.bones[n].name));
      this.target = t.findSlot(i.target.name), this.position = i.position, this.spacing = i.spacing, this.rotateMix = i.rotateMix, this.translateMix = i.translateMix;
    }
    return d.prototype.isActive = function() {
      return this.active;
    }, d.prototype.apply = function() {
      this.update();
    }, d.prototype.update = function() {
      var i = this.target.getAttachment();
      if (i instanceof s.PathAttachment) {
        var t = this.rotateMix, n = this.translateMix, r = n > 0, a = t > 0;
        if (!(!r && !a)) {
          var f = this.data, l = f.spacingMode == s.SpacingMode.Percent, p = f.rotateMode, u = p == s.RotateMode.Tangent, o = p == s.RotateMode.ChainScale, h = this.bones.length, v = u ? h : h + 1, c = this.bones, y = s.Utils.setArraySize(this.spaces, v), M = null, g = this.spacing;
          if (o || !l) {
            o && (M = s.Utils.setArraySize(this.lengths, h));
            for (var w = f.spacingMode == s.SpacingMode.Length, E = 0, x = v - 1; E < x; ) {
              var S = c[E], m = S.data.length;
              if (m < d.epsilon)
                o && (M[E] = 0), y[++E] = 0;
              else if (l) {
                if (o) {
                  var A = m * S.a, I = m * S.c, T = Math.sqrt(A * A + I * I);
                  M[E] = T;
                }
                y[++E] = g;
              } else {
                var A = m * S.a, I = m * S.c, O = Math.sqrt(A * A + I * I);
                o && (M[E] = O), y[++E] = (w ? m + g : g) * O / m;
              }
            }
          } else
            for (var E = 1; E < v; E++)
              y[E] = g;
          var R = this.computeWorldPositions(i, v, u, f.positionMode == s.PositionMode.Percent, l), D = R[0], B = R[1], P = f.offsetRotation, C = !1;
          if (P == 0)
            C = p == s.RotateMode.Chain;
          else {
            C = !1;
            var k = this.target.bone;
            P *= k.a * k.d - k.b * k.c > 0 ? s.MathUtils.degRad : -s.MathUtils.degRad;
          }
          for (var E = 0, k = 3; E < h; E++, k += 3) {
            var S = c[E];
            S.worldX += (D - S.worldX) * n, S.worldY += (B - S.worldY) * n;
            var A = R[k], I = R[k + 1], U = A - D, V = I - B;
            if (o) {
              var j = M[E];
              if (j != 0) {
                var Y = (Math.sqrt(U * U + V * V) / j - 1) * t + 1;
                S.a *= Y, S.c *= Y;
              }
            }
            if (D = A, B = I, a) {
              var X = S.a, _ = S.b, W = S.c, N = S.d, L = 0, G = 0, z = 0;
              if (u ? L = R[k - 1] : y[E + 1] == 0 ? L = R[k + 2] : L = Math.atan2(V, U), L -= Math.atan2(W, X), C) {
                G = Math.cos(L), z = Math.sin(L);
                var Z = S.data.length;
                D += (Z * (G * X - z * W) - U) * t, B += (Z * (z * X + G * W) - V) * t;
              } else
                L += P;
              L > s.MathUtils.PI ? L -= s.MathUtils.PI2 : L < -s.MathUtils.PI && (L += s.MathUtils.PI2), L *= t, G = Math.cos(L), z = Math.sin(L), S.a = G * X - z * W, S.b = G * _ - z * N, S.c = z * X + G * W, S.d = z * _ + G * N;
            }
            S.appliedValid = !1;
          }
        }
      }
    }, d.prototype.computeWorldPositions = function(i, t, n, r, a) {
      var f = this.target, l = this.position, p = this.spaces, u = s.Utils.setArraySize(this.positions, t * 3 + 2), o = null, h = i.closed, v = i.worldVerticesLength, c = v / 6, y = d.NONE;
      if (!i.constantSpeed) {
        var M = i.lengths;
        c -= h ? 1 : 2;
        var g = M[c];
        if (r && (l *= g), a)
          for (var w = 1; w < t; w++)
            p[w] *= g;
        o = s.Utils.setArraySize(this.world, 8);
        for (var w = 0, E = 0, x = 0; w < t; w++, E += 3) {
          var S = p[w];
          l += S;
          var m = l;
          if (h)
            m %= g, m < 0 && (m += g), x = 0;
          else if (m < 0) {
            y != d.BEFORE && (y = d.BEFORE, i.computeWorldVertices(f, 2, 4, o, 0, 2)), this.addBeforePosition(m, o, 0, u, E);
            continue;
          } else if (m > g) {
            y != d.AFTER && (y = d.AFTER, i.computeWorldVertices(f, v - 6, 4, o, 0, 2)), this.addAfterPosition(m - g, o, 0, u, E);
            continue;
          }
          for (; ; x++) {
            var A = M[x];
            if (!(m > A)) {
              if (x == 0)
                m /= A;
              else {
                var I = M[x - 1];
                m = (m - I) / (A - I);
              }
              break;
            }
          }
          x != y && (y = x, h && x == c ? (i.computeWorldVertices(f, v - 4, 4, o, 0, 2), i.computeWorldVertices(f, 0, 4, o, 4, 2)) : i.computeWorldVertices(f, x * 6 + 2, 8, o, 0, 2)), this.addCurvePosition(m, o[0], o[1], o[2], o[3], o[4], o[5], o[6], o[7], u, E, n || w > 0 && S == 0);
        }
        return u;
      }
      h ? (v += 2, o = s.Utils.setArraySize(this.world, v), i.computeWorldVertices(f, 2, v - 4, o, 0, 2), i.computeWorldVertices(f, 0, 2, o, v - 4, 2), o[v - 2] = o[0], o[v - 1] = o[1]) : (c--, v -= 4, o = s.Utils.setArraySize(this.world, v), i.computeWorldVertices(f, 2, v, o, 0, 2));
      for (var T = s.Utils.setArraySize(this.curves, c), O = 0, R = o[0], D = o[1], B = 0, P = 0, C = 0, k = 0, U = 0, V = 0, j = 0, Y = 0, X = 0, _ = 0, W = 0, N = 0, L = 0, G = 0, w = 0, z = 2; w < c; w++, z += 6)
        B = o[z], P = o[z + 1], C = o[z + 2], k = o[z + 3], U = o[z + 4], V = o[z + 5], j = (R - B * 2 + C) * 0.1875, Y = (D - P * 2 + k) * 0.1875, X = ((B - C) * 3 - R + U) * 0.09375, _ = ((P - k) * 3 - D + V) * 0.09375, W = j * 2 + X, N = Y * 2 + _, L = (B - R) * 0.75 + j + X * 0.16666667, G = (P - D) * 0.75 + Y + _ * 0.16666667, O += Math.sqrt(L * L + G * G), L += W, G += N, W += X, N += _, O += Math.sqrt(L * L + G * G), L += W, G += N, O += Math.sqrt(L * L + G * G), L += W + X, G += N + _, O += Math.sqrt(L * L + G * G), T[w] = O, R = U, D = V;
      if (r ? l *= O : l *= O / i.lengths[c - 1], a)
        for (var w = 1; w < t; w++)
          p[w] *= O;
      for (var Z = this.segments, q = 0, w = 0, E = 0, x = 0, Q = 0; w < t; w++, E += 3) {
        var S = p[w];
        l += S;
        var m = l;
        if (h)
          m %= O, m < 0 && (m += O), x = 0;
        else if (m < 0) {
          this.addBeforePosition(m, o, 0, u, E);
          continue;
        } else if (m > O) {
          this.addAfterPosition(m - O, o, v - 4, u, E);
          continue;
        }
        for (; ; x++) {
          var tt = T[x];
          if (!(m > tt)) {
            if (x == 0)
              m /= tt;
            else {
              var I = T[x - 1];
              m = (m - I) / (tt - I);
            }
            break;
          }
        }
        if (x != y) {
          y = x;
          var J = x * 6;
          for (R = o[J], D = o[J + 1], B = o[J + 2], P = o[J + 3], C = o[J + 4], k = o[J + 5], U = o[J + 6], V = o[J + 7], j = (R - B * 2 + C) * 0.03, Y = (D - P * 2 + k) * 0.03, X = ((B - C) * 3 - R + U) * 6e-3, _ = ((P - k) * 3 - D + V) * 6e-3, W = j * 2 + X, N = Y * 2 + _, L = (B - R) * 0.3 + j + X * 0.16666667, G = (P - D) * 0.3 + Y + _ * 0.16666667, q = Math.sqrt(L * L + G * G), Z[0] = q, J = 1; J < 8; J++)
            L += W, G += N, W += X, N += _, q += Math.sqrt(L * L + G * G), Z[J] = q;
          L += W, G += N, q += Math.sqrt(L * L + G * G), Z[8] = q, L += W + X, G += N + _, q += Math.sqrt(L * L + G * G), Z[9] = q, Q = 0;
        }
        for (m *= q; ; Q++) {
          var at = Z[Q];
          if (!(m > at)) {
            if (Q == 0)
              m /= at;
            else {
              var I = Z[Q - 1];
              m = Q + (m - I) / (at - I);
            }
            break;
          }
        }
        this.addCurvePosition(m * 0.1, R, D, B, P, C, k, U, V, u, E, n || w > 0 && S == 0);
      }
      return u;
    }, d.prototype.addBeforePosition = function(i, t, n, r, a) {
      var f = t[n], l = t[n + 1], p = t[n + 2] - f, u = t[n + 3] - l, o = Math.atan2(u, p);
      r[a] = f + i * Math.cos(o), r[a + 1] = l + i * Math.sin(o), r[a + 2] = o;
    }, d.prototype.addAfterPosition = function(i, t, n, r, a) {
      var f = t[n + 2], l = t[n + 3], p = f - t[n], u = l - t[n + 1], o = Math.atan2(u, p);
      r[a] = f + i * Math.cos(o), r[a + 1] = l + i * Math.sin(o), r[a + 2] = o;
    }, d.prototype.addCurvePosition = function(i, t, n, r, a, f, l, p, u, o, h, v) {
      if (i == 0 || isNaN(i)) {
        o[h] = t, o[h + 1] = n, o[h + 2] = Math.atan2(a - n, r - t);
        return;
      }
      var c = i * i, y = c * i, M = 1 - i, g = M * M, w = g * M, E = M * i, x = E * 3, S = M * x, m = x * i, A = t * w + r * S + f * m + p * y, I = n * w + a * S + l * m + u * y;
      o[h] = A, o[h + 1] = I, v && (i < 1e-3 ? o[h + 2] = Math.atan2(a - n, r - t) : o[h + 2] = Math.atan2(I - (n * g + a * E * 2 + l * c), A - (t * g + r * E * 2 + f * c)));
    }, d.NONE = -1, d.BEFORE = -2, d.AFTER = -3, d.epsilon = 1e-5, d;
  })();
  s.PathConstraint = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t, 0, !1) || this;
      return n.bones = new Array(), n;
    }
    return i;
  })(s.ConstraintData);
  s.PathConstraintData = e, (function(d) {
    d[d.Fixed = 0] = "Fixed", d[d.Percent = 1] = "Percent";
  })(s.PositionMode || (s.PositionMode = {})), (function(d) {
    d[d.Length = 0] = "Length", d[d.Fixed = 1] = "Fixed", d[d.Percent = 2] = "Percent";
  })(s.SpacingMode || (s.SpacingMode = {})), (function(d) {
    d[d.Tangent = 0] = "Tangent", d[d.Chain = 1] = "Chain", d[d.ChainScale = 2] = "ChainScale";
  })(s.RotateMode || (s.RotateMode = {}));
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function i(t) {
      this.toLoad = new Array(), this.assets = {}, this.clientId = t;
    }
    return i.prototype.loaded = function() {
      var t = 0;
      for (var n in this.assets)
        t++;
      return t;
    }, i;
  })(), d = (function() {
    function i(t) {
      t === void 0 && (t = ""), this.clientAssets = {}, this.queuedAssets = {}, this.rawAssets = {}, this.errors = {}, this.pathPrefix = t;
    }
    return i.prototype.queueAsset = function(t, n, r) {
      var a = this.clientAssets[t];
      return a == null && (a = new e(t), this.clientAssets[t] = a), n !== null && (a.textureLoader = n), a.toLoad.push(r), this.queuedAssets[r] === r ? !1 : (this.queuedAssets[r] = r, !0);
    }, i.prototype.loadText = function(t, n) {
      var r = this;
      if (n = this.pathPrefix + n, !!this.queueAsset(t, null, n)) {
        var a = new XMLHttpRequest();
        a.overrideMimeType("text/html"), a.onreadystatechange = function() {
          a.readyState == XMLHttpRequest.DONE && (a.status >= 200 && a.status < 300 ? r.rawAssets[n] = a.responseText : r.errors[n] = "Couldn't load text " + n + ": status " + a.status + ", " + a.responseText);
        }, a.open("GET", n, !0), a.send();
      }
    }, i.prototype.loadJson = function(t, n) {
      var r = this;
      if (n = this.pathPrefix + n, !!this.queueAsset(t, null, n)) {
        var a = new XMLHttpRequest();
        a.overrideMimeType("text/html"), a.onreadystatechange = function() {
          a.readyState == XMLHttpRequest.DONE && (a.status >= 200 && a.status < 300 ? r.rawAssets[n] = JSON.parse(a.responseText) : r.errors[n] = "Couldn't load text " + n + ": status " + a.status + ", " + a.responseText);
        }, a.open("GET", n, !0), a.send();
      }
    }, i.prototype.loadTexture = function(t, n, r) {
      var a = this;
      if (r = this.pathPrefix + r, !!this.queueAsset(t, n, r)) {
        var f = !!(typeof window < "u" && typeof navigator < "u" && window.document), l = !f && typeof importScripts < "u";
        if (l) {
          var p = { mode: "cors" };
          fetch(r, p).then(function(o) {
            return o.ok || (a.errors[r] = "Couldn't load image " + r), o.blob();
          }).then(function(o) {
            return createImageBitmap(o, {
              premultiplyAlpha: "none",
              colorSpaceConversion: "none"
            });
          }).then(function(o) {
            a.rawAssets[r] = o;
          });
        } else {
          var u = new Image();
          u.crossOrigin = "anonymous", u.onload = function(o) {
            a.rawAssets[r] = u;
          }, u.onerror = function(o) {
            a.errors[r] = "Couldn't load image " + r;
          }, u.src = r;
        }
      }
    }, i.prototype.get = function(t, n) {
      n = this.pathPrefix + n;
      var r = this.clientAssets[t];
      return r == null ? !0 : r.assets[n];
    }, i.prototype.updateClientAssets = function(t) {
      for (var n = !!(typeof window < "u" && typeof navigator < "u" && window.document), r = !n && typeof importScripts < "u", a = 0; a < t.toLoad.length; a++) {
        var f = t.toLoad[a], l = t.assets[f];
        if (l == null) {
          var p = this.rawAssets[f];
          if (p == null)
            continue;
          r ? p instanceof ImageBitmap ? t.assets[f] = t.textureLoader(p) : t.assets[f] = p : p instanceof HTMLImageElement ? t.assets[f] = t.textureLoader(p) : t.assets[f] = p;
        }
      }
    }, i.prototype.isLoadingComplete = function(t) {
      var n = this.clientAssets[t];
      return n == null ? !0 : (this.updateClientAssets(n), n.toLoad.length == n.loaded());
    }, i.prototype.dispose = function() {
    }, i.prototype.hasErrors = function() {
      return Object.keys(this.errors).length > 0;
    }, i.prototype.getErrors = function() {
      return this.errors;
    }, i;
  })();
  s.SharedAssetManager = d;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i) {
      if (this._updateCache = new Array(), this.updateCacheReset = new Array(), this.time = 0, this.scaleX = 1, this.scaleY = 1, this.x = 0, this.y = 0, i == null)
        throw new Error("data cannot be null.");
      this.data = i, this.bones = new Array();
      for (var t = 0; t < i.bones.length; t++) {
        var n = i.bones[t], r = void 0;
        if (n.parent == null)
          r = new s.Bone(n, this, null);
        else {
          var a = this.bones[n.parent.index];
          r = new s.Bone(n, this, a), a.children.push(r);
        }
        this.bones.push(r);
      }
      this.slots = new Array(), this.drawOrder = new Array();
      for (var t = 0; t < i.slots.length; t++) {
        var f = i.slots[t], r = this.bones[f.boneData.index], l = new s.Slot(f, r);
        this.slots.push(l), this.drawOrder.push(l);
      }
      this.ikConstraints = new Array();
      for (var t = 0; t < i.ikConstraints.length; t++) {
        var p = i.ikConstraints[t];
        this.ikConstraints.push(new s.IkConstraint(p, this));
      }
      this.transformConstraints = new Array();
      for (var t = 0; t < i.transformConstraints.length; t++) {
        var u = i.transformConstraints[t];
        this.transformConstraints.push(new s.TransformConstraint(u, this));
      }
      this.pathConstraints = new Array();
      for (var t = 0; t < i.pathConstraints.length; t++) {
        var o = i.pathConstraints[t];
        this.pathConstraints.push(new s.PathConstraint(o, this));
      }
      this.color = new s.Color(1, 1, 1, 1), this.updateCache();
    }
    return d.prototype.updateCache = function() {
      var i = this._updateCache;
      i.length = 0, this.updateCacheReset.length = 0;
      for (var t = this.bones, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        a.sorted = a.data.skinRequired, a.active = !a.sorted;
      }
      if (this.skin != null)
        for (var f = this.skin.bones, n = 0, r = this.skin.bones.length; n < r; n++) {
          var a = this.bones[f[n].index];
          do
            a.sorted = !1, a.active = !0, a = a.parent;
          while (a != null);
        }
      var l = this.ikConstraints, p = this.transformConstraints, u = this.pathConstraints, o = l.length, h = p.length, v = u.length, c = o + h + v;
      t: for (var n = 0; n < c; n++) {
        for (var y = 0; y < o; y++) {
          var M = l[y];
          if (M.data.order == n) {
            this.sortIkConstraint(M);
            continue t;
          }
        }
        for (var y = 0; y < h; y++) {
          var M = p[y];
          if (M.data.order == n) {
            this.sortTransformConstraint(M);
            continue t;
          }
        }
        for (var y = 0; y < v; y++) {
          var M = u[y];
          if (M.data.order == n) {
            this.sortPathConstraint(M);
            continue t;
          }
        }
      }
      for (var n = 0, r = t.length; n < r; n++)
        this.sortBone(t[n]);
    }, d.prototype.sortIkConstraint = function(i) {
      if (i.active = i.target.isActive() && (!i.data.skinRequired || this.skin != null && s.Utils.contains(this.skin.constraints, i.data, !0)), !!i.active) {
        var t = i.target;
        this.sortBone(t);
        var n = i.bones, r = n[0];
        if (this.sortBone(r), n.length > 1) {
          var a = n[n.length - 1];
          this._updateCache.indexOf(a) > -1 || this.updateCacheReset.push(a);
        }
        this._updateCache.push(i), this.sortReset(r.children), n[n.length - 1].sorted = !0;
      }
    }, d.prototype.sortPathConstraint = function(i) {
      if (i.active = i.target.bone.isActive() && (!i.data.skinRequired || this.skin != null && s.Utils.contains(this.skin.constraints, i.data, !0)), !!i.active) {
        var t = i.target, n = t.data.index, r = t.bone;
        this.skin != null && this.sortPathConstraintAttachment(this.skin, n, r), this.data.defaultSkin != null && this.data.defaultSkin != this.skin && this.sortPathConstraintAttachment(this.data.defaultSkin, n, r);
        for (var a = 0, f = this.data.skins.length; a < f; a++)
          this.sortPathConstraintAttachment(this.data.skins[a], n, r);
        var l = t.getAttachment();
        l instanceof s.PathAttachment && this.sortPathConstraintAttachmentWith(l, r);
        for (var p = i.bones, u = p.length, a = 0; a < u; a++)
          this.sortBone(p[a]);
        this._updateCache.push(i);
        for (var a = 0; a < u; a++)
          this.sortReset(p[a].children);
        for (var a = 0; a < u; a++)
          p[a].sorted = !0;
      }
    }, d.prototype.sortTransformConstraint = function(i) {
      if (i.active = i.target.isActive() && (!i.data.skinRequired || this.skin != null && s.Utils.contains(this.skin.constraints, i.data, !0)), !!i.active) {
        this.sortBone(i.target);
        var t = i.bones, n = t.length;
        if (i.data.local)
          for (var r = 0; r < n; r++) {
            var a = t[r];
            this.sortBone(a.parent), this._updateCache.indexOf(a) > -1 || this.updateCacheReset.push(a);
          }
        else
          for (var r = 0; r < n; r++)
            this.sortBone(t[r]);
        this._updateCache.push(i);
        for (var f = 0; f < n; f++)
          this.sortReset(t[f].children);
        for (var f = 0; f < n; f++)
          t[f].sorted = !0;
      }
    }, d.prototype.sortPathConstraintAttachment = function(i, t, n) {
      var r = i.attachments[t];
      if (r)
        for (var a in r)
          this.sortPathConstraintAttachmentWith(r[a], n);
    }, d.prototype.sortPathConstraintAttachmentWith = function(i, t) {
      if (i instanceof s.PathAttachment) {
        var n = i.bones;
        if (n == null)
          this.sortBone(t);
        else
          for (var r = this.bones, a = 0; a < n.length; )
            for (var f = n[a++], l = a + f; a < l; a++) {
              var p = n[a];
              this.sortBone(r[p]);
            }
      }
    }, d.prototype.sortBone = function(i) {
      if (!i.sorted) {
        var t = i.parent;
        t != null && this.sortBone(t), i.sorted = !0, this._updateCache.push(i);
      }
    }, d.prototype.sortReset = function(i) {
      for (var t = 0, n = i.length; t < n; t++) {
        var r = i[t];
        r.active && (r.sorted && this.sortReset(r.children), r.sorted = !1);
      }
    }, d.prototype.updateWorldTransform = function() {
      for (var i = this.updateCacheReset, t = 0, n = i.length; t < n; t++) {
        var r = i[t];
        r.ax = r.x, r.ay = r.y, r.arotation = r.rotation, r.ascaleX = r.scaleX, r.ascaleY = r.scaleY, r.ashearX = r.shearX, r.ashearY = r.shearY, r.appliedValid = !0;
      }
      for (var a = this._updateCache, t = 0, n = a.length; t < n; t++)
        a[t].update();
    }, d.prototype.setToSetupPose = function() {
      this.setBonesToSetupPose(), this.setSlotsToSetupPose();
    }, d.prototype.setBonesToSetupPose = function() {
      for (var i = this.bones, t = 0, n = i.length; t < n; t++)
        i[t].setToSetupPose();
      for (var r = this.ikConstraints, t = 0, n = r.length; t < n; t++) {
        var a = r[t];
        a.mix = a.data.mix, a.softness = a.data.softness, a.bendDirection = a.data.bendDirection, a.compress = a.data.compress, a.stretch = a.data.stretch;
      }
      for (var f = this.transformConstraints, t = 0, n = f.length; t < n; t++) {
        var a = f[t], l = a.data;
        a.rotateMix = l.rotateMix, a.translateMix = l.translateMix, a.scaleMix = l.scaleMix, a.shearMix = l.shearMix;
      }
      for (var p = this.pathConstraints, t = 0, n = p.length; t < n; t++) {
        var a = p[t], l = a.data;
        a.position = l.position, a.spacing = l.spacing, a.rotateMix = l.rotateMix, a.translateMix = l.translateMix;
      }
    }, d.prototype.setSlotsToSetupPose = function() {
      var i = this.slots;
      s.Utils.arrayCopy(i, 0, this.drawOrder, 0, i.length);
      for (var t = 0, n = i.length; t < n; t++)
        i[t].setToSetupPose();
    }, d.prototype.getRootBone = function() {
      return this.bones.length == 0 ? null : this.bones[0];
    }, d.prototype.findBone = function(i) {
      if (i == null)
        throw new Error("boneName cannot be null.");
      for (var t = this.bones, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.data.name == i)
          return a;
      }
      return null;
    }, d.prototype.findBoneIndex = function(i) {
      if (i == null)
        throw new Error("boneName cannot be null.");
      for (var t = this.bones, n = 0, r = t.length; n < r; n++)
        if (t[n].data.name == i)
          return n;
      return -1;
    }, d.prototype.findSlot = function(i) {
      if (i == null)
        throw new Error("slotName cannot be null.");
      for (var t = this.slots, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.data.name == i)
          return a;
      }
      return null;
    }, d.prototype.findSlotIndex = function(i) {
      if (i == null)
        throw new Error("slotName cannot be null.");
      for (var t = this.slots, n = 0, r = t.length; n < r; n++)
        if (t[n].data.name == i)
          return n;
      return -1;
    }, d.prototype.setSkinByName = function(i) {
      var t = this.data.findSkin(i);
      if (t == null)
        throw new Error("Skin not found: " + i);
      this.setSkin(t);
    }, d.prototype.setSkin = function(i) {
      if (i != this.skin) {
        if (i != null)
          if (this.skin != null)
            i.attachAll(this, this.skin);
          else
            for (var t = this.slots, n = 0, r = t.length; n < r; n++) {
              var a = t[n], f = a.data.attachmentName;
              if (f != null) {
                var l = i.getAttachment(n, f);
                l != null && a.setAttachment(l);
              }
            }
        this.skin = i, this.updateCache();
      }
    }, d.prototype.getAttachmentByName = function(i, t) {
      return this.getAttachment(this.data.findSlotIndex(i), t);
    }, d.prototype.getAttachment = function(i, t) {
      if (t == null)
        throw new Error("attachmentName cannot be null.");
      if (this.skin != null) {
        var n = this.skin.getAttachment(i, t);
        if (n != null)
          return n;
      }
      return this.data.defaultSkin != null ? this.data.defaultSkin.getAttachment(i, t) : null;
    }, d.prototype.setAttachment = function(i, t) {
      if (i == null)
        throw new Error("slotName cannot be null.");
      for (var n = this.slots, r = 0, a = n.length; r < a; r++) {
        var f = n[r];
        if (f.data.name == i) {
          var l = null;
          if (t != null && (l = this.getAttachment(r, t), l == null))
            throw new Error("Attachment not found: " + t + ", for slot: " + i);
          f.setAttachment(l);
          return;
        }
      }
      throw new Error("Slot not found: " + i);
    }, d.prototype.findIkConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.ikConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.data.name == i)
          return a;
      }
      return null;
    }, d.prototype.findTransformConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.transformConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.data.name == i)
          return a;
      }
      return null;
    }, d.prototype.findPathConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.pathConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.data.name == i)
          return a;
      }
      return null;
    }, d.prototype.getBounds = function(i, t, n) {
      if (n === void 0 && (n = new Array(2)), i == null)
        throw new Error("offset cannot be null.");
      if (t == null)
        throw new Error("size cannot be null.");
      for (var r = this.drawOrder, a = Number.POSITIVE_INFINITY, f = Number.POSITIVE_INFINITY, l = Number.NEGATIVE_INFINITY, p = Number.NEGATIVE_INFINITY, u = 0, o = r.length; u < o; u++) {
        var h = r[u];
        if (h.bone.active) {
          var v = 0, c = null, y = h.getAttachment();
          if (y instanceof s.RegionAttachment)
            v = 8, c = s.Utils.setArraySize(n, v, 0), y.computeWorldVertices(h.bone, c, 0, 2);
          else if (y instanceof s.MeshAttachment) {
            var M = y;
            v = M.worldVerticesLength, c = s.Utils.setArraySize(n, v, 0), M.computeWorldVertices(h, 0, v, c, 0, 2);
          }
          if (c != null)
            for (var g = 0, w = c.length; g < w; g += 2) {
              var E = c[g], x = c[g + 1];
              a = Math.min(a, E), f = Math.min(f, x), l = Math.max(l, E), p = Math.max(p, x);
            }
        }
      }
      i.set(a, f), t.set(l - a, p - f);
    }, d.prototype.update = function(i) {
      this.time += i;
    }, d;
  })();
  s.Skeleton = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function n(r) {
      this.scale = 1, this.linkedMeshes = new Array(), this.attachmentLoader = r;
    }
    return n.prototype.readSkeletonData = function(r) {
      var a = this.scale, f = new s.SkeletonData();
      f.name = "";
      var l = new d(r);
      if (f.hash = l.readString(), f.version = l.readString(), f.version == "3.8.75")
        throw new Error("Unsupported skeleton data, please export with a newer version of Spine.");
      f.x = l.readFloat(), f.y = l.readFloat(), f.width = l.readFloat(), f.height = l.readFloat();
      var p = l.readBoolean();
      p && (f.fps = l.readFloat(), f.imagesPath = l.readString(), f.audioPath = l.readString());
      var u = 0;
      u = l.readInt(!0);
      for (var o = 0; o < u; o++)
        l.strings.push(l.readString());
      u = l.readInt(!0);
      for (var o = 0; o < u; o++) {
        var h = l.readString(), v = o == 0 ? null : f.bones[l.readInt(!0)], c = new s.BoneData(o, h, v);
        c.rotation = l.readFloat(), c.x = l.readFloat() * a, c.y = l.readFloat() * a, c.scaleX = l.readFloat(), c.scaleY = l.readFloat(), c.shearX = l.readFloat(), c.shearY = l.readFloat(), c.length = l.readFloat() * a, c.transformMode = n.TransformModeValues[l.readInt(!0)], c.skinRequired = l.readBoolean(), p && s.Color.rgba8888ToColor(c.color, l.readInt32()), f.bones.push(c);
      }
      u = l.readInt(!0);
      for (var o = 0; o < u; o++) {
        var y = l.readString(), M = f.bones[l.readInt(!0)], c = new s.SlotData(o, y, M);
        s.Color.rgba8888ToColor(c.color, l.readInt32());
        var g = l.readInt32();
        g != -1 && s.Color.rgb888ToColor(c.darkColor = new s.Color(), g), c.attachmentName = l.readStringRef(), c.blendMode = n.BlendModeValues[l.readInt(!0)], f.slots.push(c);
      }
      u = l.readInt(!0);
      for (var o = 0, w = void 0; o < u; o++) {
        var c = new s.IkConstraintData(l.readString());
        c.order = l.readInt(!0), c.skinRequired = l.readBoolean(), w = l.readInt(!0);
        for (var E = 0; E < w; E++)
          c.bones.push(f.bones[l.readInt(!0)]);
        c.target = f.bones[l.readInt(!0)], c.mix = l.readFloat(), c.softness = l.readFloat() * a, c.bendDirection = l.readByte(), c.compress = l.readBoolean(), c.stretch = l.readBoolean(), c.uniform = l.readBoolean(), f.ikConstraints.push(c);
      }
      u = l.readInt(!0);
      for (var o = 0, w = void 0; o < u; o++) {
        var c = new s.TransformConstraintData(l.readString());
        c.order = l.readInt(!0), c.skinRequired = l.readBoolean(), w = l.readInt(!0);
        for (var E = 0; E < w; E++)
          c.bones.push(f.bones[l.readInt(!0)]);
        c.target = f.bones[l.readInt(!0)], c.local = l.readBoolean(), c.relative = l.readBoolean(), c.offsetRotation = l.readFloat(), c.offsetX = l.readFloat() * a, c.offsetY = l.readFloat() * a, c.offsetScaleX = l.readFloat(), c.offsetScaleY = l.readFloat(), c.offsetShearY = l.readFloat(), c.rotateMix = l.readFloat(), c.translateMix = l.readFloat(), c.scaleMix = l.readFloat(), c.shearMix = l.readFloat(), f.transformConstraints.push(c);
      }
      u = l.readInt(!0);
      for (var o = 0, w = void 0; o < u; o++) {
        var c = new s.PathConstraintData(l.readString());
        c.order = l.readInt(!0), c.skinRequired = l.readBoolean(), w = l.readInt(!0);
        for (var E = 0; E < w; E++)
          c.bones.push(f.bones[l.readInt(!0)]);
        c.target = f.slots[l.readInt(!0)], c.positionMode = n.PositionModeValues[l.readInt(!0)], c.spacingMode = n.SpacingModeValues[l.readInt(!0)], c.rotateMode = n.RotateModeValues[l.readInt(!0)], c.offsetRotation = l.readFloat(), c.position = l.readFloat(), c.positionMode == s.PositionMode.Fixed && (c.position *= a), c.spacing = l.readFloat(), (c.spacingMode == s.SpacingMode.Length || c.spacingMode == s.SpacingMode.Fixed) && (c.spacing *= a), c.rotateMix = l.readFloat(), c.translateMix = l.readFloat(), f.pathConstraints.push(c);
      }
      var x = this.readSkin(l, f, !0, p);
      x != null && (f.defaultSkin = x, f.skins.push(x));
      {
        var o = f.skins.length;
        for (s.Utils.setArraySize(f.skins, u = o + l.readInt(!0)); o < u; o++)
          f.skins[o] = this.readSkin(l, f, !1, p);
      }
      u = this.linkedMeshes.length;
      for (var o = 0; o < u; o++) {
        var S = this.linkedMeshes[o], m = S.skin == null ? f.defaultSkin : f.findSkin(S.skin);
        if (m == null)
          throw new Error("Skin not found: " + S.skin);
        var A = m.getAttachment(S.slotIndex, S.parent);
        if (A == null)
          throw new Error("Parent mesh not found: " + S.parent);
        S.mesh.deformAttachment = S.inheritDeform ? A : S.mesh, S.mesh.setParentMesh(A), S.mesh.updateUVs();
      }
      this.linkedMeshes.length = 0, u = l.readInt(!0);
      for (var o = 0; o < u; o++) {
        var c = new s.EventData(l.readStringRef());
        c.intValue = l.readInt(!1), c.floatValue = l.readFloat(), c.stringValue = l.readString(), c.audioPath = l.readString(), c.audioPath != null && (c.volume = l.readFloat(), c.balance = l.readFloat()), f.events.push(c);
      }
      u = l.readInt(!0);
      for (var o = 0; o < u; o++)
        f.animations.push(this.readAnimation(l, l.readString(), f));
      return f;
    }, n.prototype.readSkin = function(r, a, f, l) {
      var p = null, u = 0;
      if (f) {
        if (u = r.readInt(!0), u == 0)
          return null;
        p = new s.Skin("default");
      } else {
        p = new s.Skin(r.readStringRef()), p.bones.length = r.readInt(!0);
        for (var o = 0, h = p.bones.length; o < h; o++)
          p.bones[o] = a.bones[r.readInt(!0)];
        for (var o = 0, h = r.readInt(!0); o < h; o++)
          p.constraints.push(a.ikConstraints[r.readInt(!0)]);
        for (var o = 0, h = r.readInt(!0); o < h; o++)
          p.constraints.push(a.transformConstraints[r.readInt(!0)]);
        for (var o = 0, h = r.readInt(!0); o < h; o++)
          p.constraints.push(a.pathConstraints[r.readInt(!0)]);
        u = r.readInt(!0);
      }
      for (var o = 0; o < u; o++)
        for (var v = r.readInt(!0), c = 0, y = r.readInt(!0); c < y; c++) {
          var M = r.readStringRef(), g = this.readAttachment(r, a, p, v, M, l);
          g != null && p.setAttachment(v, M, g);
        }
      return p;
    }, n.prototype.readAttachment = function(r, a, f, l, p, u) {
      var o = this.scale, h = r.readStringRef();
      h == null && (h = p);
      var v = r.readByte(), c = n.AttachmentTypeValues[v];
      switch (c) {
        case s.AttachmentType.Region: {
          var y = r.readStringRef(), M = r.readFloat(), g = r.readFloat(), w = r.readFloat(), E = r.readFloat(), x = r.readFloat(), S = r.readFloat(), m = r.readFloat(), A = r.readInt32();
          y == null && (y = h);
          var I = this.attachmentLoader.newRegionAttachment(f, h, y);
          return I == null ? null : (I.path = y, I.x = g * o, I.y = w * o, I.scaleX = E, I.scaleY = x, I.rotation = M, I.width = S * o, I.height = m * o, s.Color.rgba8888ToColor(I.color, A), I.updateOffset(), I);
        }
        case s.AttachmentType.BoundingBox: {
          var T = r.readInt(!0), O = this.readVertices(r, T), A = u ? r.readInt32() : 0, R = this.attachmentLoader.newBoundingBoxAttachment(f, h);
          return R == null ? null : (R.worldVerticesLength = T << 1, R.vertices = O.vertices, R.bones = O.bones, u && s.Color.rgba8888ToColor(R.color, A), R);
        }
        case s.AttachmentType.Mesh: {
          var y = r.readStringRef(), A = r.readInt32(), T = r.readInt(!0), D = this.readFloatArray(r, T << 1, 1), B = this.readShortArray(r), O = this.readVertices(r, T), P = r.readInt(!0), C = null, S = 0, m = 0;
          u && (C = this.readShortArray(r), S = r.readFloat(), m = r.readFloat()), y == null && (y = h);
          var k = this.attachmentLoader.newMeshAttachment(f, h, y);
          return k == null ? null : (k.path = y, s.Color.rgba8888ToColor(k.color, A), k.bones = O.bones, k.vertices = O.vertices, k.worldVerticesLength = T << 1, k.triangles = B, k.regionUVs = D, k.updateUVs(), k.hullLength = P << 1, u && (k.edges = C, k.width = S * o, k.height = m * o), k);
        }
        case s.AttachmentType.LinkedMesh: {
          var y = r.readStringRef(), A = r.readInt32(), U = r.readStringRef(), V = r.readStringRef(), j = r.readBoolean(), S = 0, m = 0;
          u && (S = r.readFloat(), m = r.readFloat()), y == null && (y = h);
          var k = this.attachmentLoader.newMeshAttachment(f, h, y);
          return k == null ? null : (k.path = y, s.Color.rgba8888ToColor(k.color, A), u && (k.width = S * o, k.height = m * o), this.linkedMeshes.push(new i(k, U, l, V, j)), k);
        }
        case s.AttachmentType.Path: {
          for (var Y = r.readBoolean(), X = r.readBoolean(), T = r.readInt(!0), O = this.readVertices(r, T), _ = s.Utils.newArray(T / 3, 0), W = 0, N = _.length; W < N; W++)
            _[W] = r.readFloat() * o;
          var A = u ? r.readInt32() : 0, y = this.attachmentLoader.newPathAttachment(f, h);
          return y == null ? null : (y.closed = Y, y.constantSpeed = X, y.worldVerticesLength = T << 1, y.vertices = O.vertices, y.bones = O.bones, y.lengths = _, u && s.Color.rgba8888ToColor(y.color, A), y);
        }
        case s.AttachmentType.Point: {
          var M = r.readFloat(), g = r.readFloat(), w = r.readFloat(), A = u ? r.readInt32() : 0, L = this.attachmentLoader.newPointAttachment(f, h);
          return L == null ? null : (L.x = g * o, L.y = w * o, L.rotation = M, u && s.Color.rgba8888ToColor(L.color, A), L);
        }
        case s.AttachmentType.Clipping: {
          var G = r.readInt(!0), T = r.readInt(!0), O = this.readVertices(r, T), A = u ? r.readInt32() : 0, z = this.attachmentLoader.newClippingAttachment(f, h);
          return z == null ? null : (z.endSlot = a.slots[G], z.worldVerticesLength = T << 1, z.vertices = O.vertices, z.bones = O.bones, u && s.Color.rgba8888ToColor(z.color, A), z);
        }
      }
      return null;
    }, n.prototype.readVertices = function(r, a) {
      var f = a << 1, l = new t(), p = this.scale;
      if (!r.readBoolean())
        return l.vertices = this.readFloatArray(r, f, p), l;
      for (var u = new Array(), o = new Array(), h = 0; h < a; h++) {
        var v = r.readInt(!0);
        o.push(v);
        for (var c = 0; c < v; c++)
          o.push(r.readInt(!0)), u.push(r.readFloat() * p), u.push(r.readFloat() * p), u.push(r.readFloat());
      }
      return l.vertices = s.Utils.toFloatArray(u), l.bones = o, l;
    }, n.prototype.readFloatArray = function(r, a, f) {
      var l = new Array(a);
      if (f == 1)
        for (var p = 0; p < a; p++)
          l[p] = r.readFloat();
      else
        for (var p = 0; p < a; p++)
          l[p] = r.readFloat() * f;
      return l;
    }, n.prototype.readShortArray = function(r) {
      for (var a = r.readInt(!0), f = new Array(a), l = 0; l < a; l++)
        f[l] = r.readShort();
      return f;
    }, n.prototype.readAnimation = function(r, a, f) {
      for (var l = new Array(), p = this.scale, u = 0, o = new s.Color(), h = new s.Color(), v = 0, c = r.readInt(!0); v < c; v++)
        for (var y = r.readInt(!0), M = 0, g = r.readInt(!0); M < g; M++) {
          var w = r.readByte(), E = r.readInt(!0);
          switch (w) {
            case n.SLOT_ATTACHMENT: {
              var x = new s.AttachmentTimeline(E);
              x.slotIndex = y;
              for (var S = 0; S < E; S++)
                x.setFrame(S, r.readFloat(), r.readStringRef());
              l.push(x), u = Math.max(u, x.frames[E - 1]);
              break;
            }
            case n.SLOT_COLOR: {
              var x = new s.ColorTimeline(E);
              x.slotIndex = y;
              for (var S = 0; S < E; S++) {
                var m = r.readFloat();
                s.Color.rgba8888ToColor(o, r.readInt32()), x.setFrame(S, m, o.r, o.g, o.b, o.a), S < E - 1 && this.readCurve(r, S, x);
              }
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.ColorTimeline.ENTRIES]);
              break;
            }
            case n.SLOT_TWO_COLOR: {
              var x = new s.TwoColorTimeline(E);
              x.slotIndex = y;
              for (var S = 0; S < E; S++) {
                var m = r.readFloat();
                s.Color.rgba8888ToColor(o, r.readInt32()), s.Color.rgb888ToColor(h, r.readInt32()), x.setFrame(S, m, o.r, o.g, o.b, o.a, h.r, h.g, h.b), S < E - 1 && this.readCurve(r, S, x);
              }
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.TwoColorTimeline.ENTRIES]);
              break;
            }
          }
        }
      for (var v = 0, c = r.readInt(!0); v < c; v++)
        for (var A = r.readInt(!0), M = 0, g = r.readInt(!0); M < g; M++) {
          var w = r.readByte(), E = r.readInt(!0);
          switch (w) {
            case n.BONE_ROTATE: {
              var x = new s.RotateTimeline(E);
              x.boneIndex = A;
              for (var S = 0; S < E; S++)
                x.setFrame(S, r.readFloat(), r.readFloat()), S < E - 1 && this.readCurve(r, S, x);
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.RotateTimeline.ENTRIES]);
              break;
            }
            case n.BONE_TRANSLATE:
            case n.BONE_SCALE:
            case n.BONE_SHEAR: {
              var x = void 0, I = 1;
              w == n.BONE_SCALE ? x = new s.ScaleTimeline(E) : w == n.BONE_SHEAR ? x = new s.ShearTimeline(E) : (x = new s.TranslateTimeline(E), I = p), x.boneIndex = A;
              for (var S = 0; S < E; S++)
                x.setFrame(S, r.readFloat(), r.readFloat() * I, r.readFloat() * I), S < E - 1 && this.readCurve(r, S, x);
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.TranslateTimeline.ENTRIES]);
              break;
            }
          }
        }
      for (var v = 0, c = r.readInt(!0); v < c; v++) {
        var T = r.readInt(!0), E = r.readInt(!0), x = new s.IkConstraintTimeline(E);
        x.ikConstraintIndex = T;
        for (var S = 0; S < E; S++)
          x.setFrame(S, r.readFloat(), r.readFloat(), r.readFloat() * p, r.readByte(), r.readBoolean(), r.readBoolean()), S < E - 1 && this.readCurve(r, S, x);
        l.push(x), u = Math.max(u, x.frames[(E - 1) * s.IkConstraintTimeline.ENTRIES]);
      }
      for (var v = 0, c = r.readInt(!0); v < c; v++) {
        var T = r.readInt(!0), E = r.readInt(!0), x = new s.TransformConstraintTimeline(E);
        x.transformConstraintIndex = T;
        for (var S = 0; S < E; S++)
          x.setFrame(S, r.readFloat(), r.readFloat(), r.readFloat(), r.readFloat(), r.readFloat()), S < E - 1 && this.readCurve(r, S, x);
        l.push(x), u = Math.max(u, x.frames[(E - 1) * s.TransformConstraintTimeline.ENTRIES]);
      }
      for (var v = 0, c = r.readInt(!0); v < c; v++)
        for (var T = r.readInt(!0), O = f.pathConstraints[T], M = 0, g = r.readInt(!0); M < g; M++) {
          var w = r.readByte(), E = r.readInt(!0);
          switch (w) {
            case n.PATH_POSITION:
            case n.PATH_SPACING: {
              var x = void 0, I = 1;
              w == n.PATH_SPACING ? (x = new s.PathConstraintSpacingTimeline(E), (O.spacingMode == s.SpacingMode.Length || O.spacingMode == s.SpacingMode.Fixed) && (I = p)) : (x = new s.PathConstraintPositionTimeline(E), O.positionMode == s.PositionMode.Fixed && (I = p)), x.pathConstraintIndex = T;
              for (var S = 0; S < E; S++)
                x.setFrame(S, r.readFloat(), r.readFloat() * I), S < E - 1 && this.readCurve(r, S, x);
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.PathConstraintPositionTimeline.ENTRIES]);
              break;
            }
            case n.PATH_MIX: {
              var x = new s.PathConstraintMixTimeline(E);
              x.pathConstraintIndex = T;
              for (var S = 0; S < E; S++)
                x.setFrame(S, r.readFloat(), r.readFloat(), r.readFloat()), S < E - 1 && this.readCurve(r, S, x);
              l.push(x), u = Math.max(u, x.frames[(E - 1) * s.PathConstraintMixTimeline.ENTRIES]);
              break;
            }
          }
        }
      for (var v = 0, c = r.readInt(!0); v < c; v++)
        for (var R = f.skins[r.readInt(!0)], M = 0, g = r.readInt(!0); M < g; M++)
          for (var y = r.readInt(!0), D = 0, B = r.readInt(!0); D < B; D++) {
            var P = R.getAttachment(y, r.readStringRef()), C = P.bones != null, k = P.vertices, U = C ? k.length / 3 * 2 : k.length, E = r.readInt(!0), x = new s.DeformTimeline(E);
            x.slotIndex = y, x.attachment = P;
            for (var S = 0; S < E; S++) {
              var m = r.readFloat(), V = void 0, j = r.readInt(!0);
              if (j == 0)
                V = C ? s.Utils.newFloatArray(U) : k;
              else {
                V = s.Utils.newFloatArray(U);
                var Y = r.readInt(!0);
                if (j += Y, p == 1)
                  for (var X = Y; X < j; X++)
                    V[X] = r.readFloat();
                else
                  for (var X = Y; X < j; X++)
                    V[X] = r.readFloat() * p;
                if (!C)
                  for (var X = 0, _ = V.length; X < _; X++)
                    V[X] += k[X];
              }
              x.setFrame(S, m, V), S < E - 1 && this.readCurve(r, S, x);
            }
            l.push(x), u = Math.max(u, x.frames[E - 1]);
          }
      var W = r.readInt(!0);
      if (W > 0) {
        for (var x = new s.DrawOrderTimeline(W), N = f.slots.length, v = 0; v < W; v++) {
          for (var m = r.readFloat(), L = r.readInt(!0), G = s.Utils.newArray(N, 0), M = N - 1; M >= 0; M--)
            G[M] = -1;
          for (var z = s.Utils.newArray(N - L, 0), Z = 0, q = 0, M = 0; M < L; M++) {
            for (var y = r.readInt(!0); Z != y; )
              z[q++] = Z++;
            G[Z + r.readInt(!0)] = Z++;
          }
          for (; Z < N; )
            z[q++] = Z++;
          for (var M = N - 1; M >= 0; M--)
            G[M] == -1 && (G[M] = z[--q]);
          x.setFrame(v, m, G);
        }
        l.push(x), u = Math.max(u, x.frames[W - 1]);
      }
      var Q = r.readInt(!0);
      if (Q > 0) {
        for (var x = new s.EventTimeline(Q), v = 0; v < Q; v++) {
          var m = r.readFloat(), tt = f.events[r.readInt(!0)], J = new s.Event(m, tt);
          J.intValue = r.readInt(!1), J.floatValue = r.readFloat(), J.stringValue = r.readBoolean() ? r.readString() : tt.stringValue, J.data.audioPath != null && (J.volume = r.readFloat(), J.balance = r.readFloat()), x.setFrame(v, J);
        }
        l.push(x), u = Math.max(u, x.frames[Q - 1]);
      }
      return new s.Animation(a, l, u);
    }, n.prototype.readCurve = function(r, a, f) {
      switch (r.readByte()) {
        case n.CURVE_STEPPED:
          f.setStepped(a);
          break;
        case n.CURVE_BEZIER:
          this.setCurve(f, a, r.readFloat(), r.readFloat(), r.readFloat(), r.readFloat());
          break;
      }
    }, n.prototype.setCurve = function(r, a, f, l, p, u) {
      r.setCurve(a, f, l, p, u);
    }, n.AttachmentTypeValues = [0, 1, 2, 3, 4, 5, 6], n.TransformModeValues = [s.TransformMode.Normal, s.TransformMode.OnlyTranslation, s.TransformMode.NoRotationOrReflection, s.TransformMode.NoScale, s.TransformMode.NoScaleOrReflection], n.PositionModeValues = [s.PositionMode.Fixed, s.PositionMode.Percent], n.SpacingModeValues = [s.SpacingMode.Length, s.SpacingMode.Fixed, s.SpacingMode.Percent], n.RotateModeValues = [s.RotateMode.Tangent, s.RotateMode.Chain, s.RotateMode.ChainScale], n.BlendModeValues = [s.BlendMode.Normal, s.BlendMode.Additive, s.BlendMode.Multiply, s.BlendMode.Screen], n.BONE_ROTATE = 0, n.BONE_TRANSLATE = 1, n.BONE_SCALE = 2, n.BONE_SHEAR = 3, n.SLOT_ATTACHMENT = 0, n.SLOT_COLOR = 1, n.SLOT_TWO_COLOR = 2, n.PATH_POSITION = 0, n.PATH_SPACING = 1, n.PATH_MIX = 2, n.CURVE_LINEAR = 0, n.CURVE_STEPPED = 1, n.CURVE_BEZIER = 2, n;
  })();
  s.SkeletonBinary = e;
  var d = (function() {
    function n(r, a, f, l) {
      a === void 0 && (a = new Array()), f === void 0 && (f = 0), l === void 0 && (l = new DataView(r.buffer)), this.strings = a, this.index = f, this.buffer = l;
    }
    return n.prototype.readByte = function() {
      return this.buffer.getInt8(this.index++);
    }, n.prototype.readShort = function() {
      var r = this.buffer.getInt16(this.index);
      return this.index += 2, r;
    }, n.prototype.readInt32 = function() {
      var r = this.buffer.getInt32(this.index);
      return this.index += 4, r;
    }, n.prototype.readInt = function(r) {
      var a = this.readByte(), f = a & 127;
      return (a & 128) != 0 && (a = this.readByte(), f |= (a & 127) << 7, (a & 128) != 0 && (a = this.readByte(), f |= (a & 127) << 14, (a & 128) != 0 && (a = this.readByte(), f |= (a & 127) << 21, (a & 128) != 0 && (a = this.readByte(), f |= (a & 127) << 28)))), r ? f : f >>> 1 ^ -(f & 1);
    }, n.prototype.readStringRef = function() {
      var r = this.readInt(!0);
      return r == 0 ? null : this.strings[r - 1];
    }, n.prototype.readString = function() {
      var r = this.readInt(!0);
      switch (r) {
        case 0:
          return null;
        case 1:
          return "";
      }
      r--;
      for (var a = "", f = 0; f < r; ) {
        var l = this.readByte();
        switch (l >> 4) {
          case 12:
          case 13:
            a += String.fromCharCode((l & 31) << 6 | this.readByte() & 63), f += 2;
            break;
          case 14:
            a += String.fromCharCode((l & 15) << 12 | (this.readByte() & 63) << 6 | this.readByte() & 63), f += 3;
            break;
          default:
            a += String.fromCharCode(l), f++;
        }
      }
      return a;
    }, n.prototype.readFloat = function() {
      var r = this.buffer.getFloat32(this.index);
      return this.index += 4, r;
    }, n.prototype.readBoolean = function() {
      return this.readByte() != 0;
    }, n;
  })(), i = /* @__PURE__ */ (function() {
    function n(r, a, f, l, p) {
      this.mesh = r, this.skin = a, this.slotIndex = f, this.parent = l, this.inheritDeform = p;
    }
    return n;
  })(), t = /* @__PURE__ */ (function() {
    function n(r, a) {
      r === void 0 && (r = null), a === void 0 && (a = null), this.bones = r, this.vertices = a;
    }
    return n;
  })();
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d() {
      this.minX = 0, this.minY = 0, this.maxX = 0, this.maxY = 0, this.boundingBoxes = new Array(), this.polygons = new Array(), this.polygonPool = new s.Pool(function() {
        return s.Utils.newFloatArray(16);
      });
    }
    return d.prototype.update = function(i, t) {
      if (i == null)
        throw new Error("skeleton cannot be null.");
      var n = this.boundingBoxes, r = this.polygons, a = this.polygonPool, f = i.slots, l = f.length;
      n.length = 0, a.freeAll(r), r.length = 0;
      for (var p = 0; p < l; p++) {
        var u = f[p];
        if (u.bone.active) {
          var o = u.getAttachment();
          if (o instanceof s.BoundingBoxAttachment) {
            var h = o;
            n.push(h);
            var v = a.obtain();
            v.length != h.worldVerticesLength && (v = s.Utils.newFloatArray(h.worldVerticesLength)), r.push(v), h.computeWorldVertices(u, 0, h.worldVerticesLength, v, 0, 2);
          }
        }
      }
      t ? this.aabbCompute() : (this.minX = Number.POSITIVE_INFINITY, this.minY = Number.POSITIVE_INFINITY, this.maxX = Number.NEGATIVE_INFINITY, this.maxY = Number.NEGATIVE_INFINITY);
    }, d.prototype.aabbCompute = function() {
      for (var i = Number.POSITIVE_INFINITY, t = Number.POSITIVE_INFINITY, n = Number.NEGATIVE_INFINITY, r = Number.NEGATIVE_INFINITY, a = this.polygons, f = 0, l = a.length; f < l; f++)
        for (var p = a[f], u = p, o = 0, h = p.length; o < h; o += 2) {
          var v = u[o], c = u[o + 1];
          i = Math.min(i, v), t = Math.min(t, c), n = Math.max(n, v), r = Math.max(r, c);
        }
      this.minX = i, this.minY = t, this.maxX = n, this.maxY = r;
    }, d.prototype.aabbContainsPoint = function(i, t) {
      return i >= this.minX && i <= this.maxX && t >= this.minY && t <= this.maxY;
    }, d.prototype.aabbIntersectsSegment = function(i, t, n, r) {
      var a = this.minX, f = this.minY, l = this.maxX, p = this.maxY;
      if (i <= a && n <= a || t <= f && r <= f || i >= l && n >= l || t >= p && r >= p)
        return !1;
      var u = (r - t) / (n - i), o = u * (a - i) + t;
      if (o > f && o < p || (o = u * (l - i) + t, o > f && o < p))
        return !0;
      var h = (f - t) / u + i;
      return h > a && h < l || (h = (p - t) / u + i, h > a && h < l);
    }, d.prototype.aabbIntersectsSkeleton = function(i) {
      return this.minX < i.maxX && this.maxX > i.minX && this.minY < i.maxY && this.maxY > i.minY;
    }, d.prototype.containsPoint = function(i, t) {
      for (var n = this.polygons, r = 0, a = n.length; r < a; r++)
        if (this.containsPointPolygon(n[r], i, t))
          return this.boundingBoxes[r];
      return null;
    }, d.prototype.containsPointPolygon = function(i, t, n) {
      for (var r = i, a = i.length, f = a - 2, l = !1, p = 0; p < a; p += 2) {
        var u = r[p + 1], o = r[f + 1];
        if (u < n && o >= n || o < n && u >= n) {
          var h = r[p];
          h + (n - u) / (o - u) * (r[f] - h) < t && (l = !l);
        }
        f = p;
      }
      return l;
    }, d.prototype.intersectsSegment = function(i, t, n, r) {
      for (var a = this.polygons, f = 0, l = a.length; f < l; f++)
        if (this.intersectsSegmentPolygon(a[f], i, t, n, r))
          return this.boundingBoxes[f];
      return null;
    }, d.prototype.intersectsSegmentPolygon = function(i, t, n, r, a) {
      for (var f = i, l = i.length, p = t - r, u = n - a, o = t * a - n * r, h = f[l - 2], v = f[l - 1], c = 0; c < l; c += 2) {
        var y = f[c], M = f[c + 1], g = h * M - v * y, w = h - y, E = v - M, x = p * E - u * w, S = (o * w - p * g) / x;
        if ((S >= h && S <= y || S >= y && S <= h) && (S >= t && S <= r || S >= r && S <= t)) {
          var m = (o * E - u * g) / x;
          if ((m >= v && m <= M || m >= M && m <= v) && (m >= n && m <= a || m >= a && m <= n))
            return !0;
        }
        h = y, v = M;
      }
      return !1;
    }, d.prototype.getPolygon = function(i) {
      if (i == null)
        throw new Error("boundingBox cannot be null.");
      var t = this.boundingBoxes.indexOf(i);
      return t == -1 ? null : this.polygons[t];
    }, d.prototype.getWidth = function() {
      return this.maxX - this.minX;
    }, d.prototype.getHeight = function() {
      return this.maxY - this.minY;
    }, d;
  })();
  s.SkeletonBounds = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d() {
      this.triangulator = new s.Triangulator(), this.clippingPolygon = new Array(), this.clipOutput = new Array(), this.clippedVertices = new Array(), this.clippedTriangles = new Array(), this.scratch = new Array();
    }
    return d.prototype.clipStart = function(i, t) {
      if (this.clipAttachment != null)
        return 0;
      this.clipAttachment = t;
      var n = t.worldVerticesLength, r = s.Utils.setArraySize(this.clippingPolygon, n);
      t.computeWorldVertices(i, 0, n, r, 0, 2);
      var a = this.clippingPolygon;
      d.makeClockwise(a);
      for (var f = this.clippingPolygons = this.triangulator.decompose(a, this.triangulator.triangulate(a)), l = 0, p = f.length; l < p; l++) {
        var u = f[l];
        d.makeClockwise(u), u.push(u[0]), u.push(u[1]);
      }
      return f.length;
    }, d.prototype.clipEndWithSlot = function(i) {
      this.clipAttachment != null && this.clipAttachment.endSlot == i.data && this.clipEnd();
    }, d.prototype.clipEnd = function() {
      this.clipAttachment != null && (this.clipAttachment = null, this.clippingPolygons = null, this.clippedVertices.length = 0, this.clippedTriangles.length = 0, this.clippingPolygon.length = 0);
    }, d.prototype.isClipping = function() {
      return this.clipAttachment != null;
    }, d.prototype.clipTriangles = function(i, t, n, r, a, f, l, p) {
      var u = this.clipOutput, o = this.clippedVertices, h = this.clippedTriangles, v = this.clippingPolygons, c = this.clippingPolygons.length, y = p ? 12 : 8, M = 0;
      o.length = 0, h.length = 0;
      t: for (var g = 0; g < r; g += 3) {
        var w = n[g] << 1, E = i[w], x = i[w + 1], S = a[w], m = a[w + 1];
        w = n[g + 1] << 1;
        var A = i[w], I = i[w + 1], T = a[w], O = a[w + 1];
        w = n[g + 2] << 1;
        for (var R = i[w], D = i[w + 1], B = a[w], P = a[w + 1], C = 0; C < c; C++) {
          var k = o.length;
          if (this.clip(E, x, A, I, R, D, v[C], u)) {
            var U = u.length;
            if (U == 0)
              continue;
            for (var V = I - D, j = R - A, Y = E - R, X = D - x, _ = 1 / (V * Y + j * (x - D)), W = U >> 1, N = this.clipOutput, L = s.Utils.setArraySize(o, k + W * y), G = 0; G < U; G += 2) {
              var z = N[G], Z = N[G + 1];
              L[k] = z, L[k + 1] = Z, L[k + 2] = f.r, L[k + 3] = f.g, L[k + 4] = f.b, L[k + 5] = f.a;
              var q = z - R, Q = Z - D, tt = (V * q + j * Q) * _, J = (X * q + Y * Q) * _, at = 1 - tt - J;
              L[k + 6] = S * tt + T * J + B * at, L[k + 7] = m * tt + O * J + P * at, p && (L[k + 8] = l.r, L[k + 9] = l.g, L[k + 10] = l.b, L[k + 11] = l.a), k += y;
            }
            k = h.length;
            var nt = s.Utils.setArraySize(h, k + 3 * (W - 2));
            W--;
            for (var G = 1; G < W; G++)
              nt[k] = M, nt[k + 1] = M + G, nt[k + 2] = M + G + 1, k += 3;
            M += W + 1;
          } else {
            var L = s.Utils.setArraySize(o, k + 3 * y);
            L[k] = E, L[k + 1] = x, L[k + 2] = f.r, L[k + 3] = f.g, L[k + 4] = f.b, L[k + 5] = f.a, p ? (L[k + 6] = S, L[k + 7] = m, L[k + 8] = l.r, L[k + 9] = l.g, L[k + 10] = l.b, L[k + 11] = l.a, L[k + 12] = A, L[k + 13] = I, L[k + 14] = f.r, L[k + 15] = f.g, L[k + 16] = f.b, L[k + 17] = f.a, L[k + 18] = T, L[k + 19] = O, L[k + 20] = l.r, L[k + 21] = l.g, L[k + 22] = l.b, L[k + 23] = l.a, L[k + 24] = R, L[k + 25] = D, L[k + 26] = f.r, L[k + 27] = f.g, L[k + 28] = f.b, L[k + 29] = f.a, L[k + 30] = B, L[k + 31] = P, L[k + 32] = l.r, L[k + 33] = l.g, L[k + 34] = l.b, L[k + 35] = l.a) : (L[k + 6] = S, L[k + 7] = m, L[k + 8] = A, L[k + 9] = I, L[k + 10] = f.r, L[k + 11] = f.g, L[k + 12] = f.b, L[k + 13] = f.a, L[k + 14] = T, L[k + 15] = O, L[k + 16] = R, L[k + 17] = D, L[k + 18] = f.r, L[k + 19] = f.g, L[k + 20] = f.b, L[k + 21] = f.a, L[k + 22] = B, L[k + 23] = P), k = h.length;
            var nt = s.Utils.setArraySize(h, k + 3);
            nt[k] = M, nt[k + 1] = M + 1, nt[k + 2] = M + 2, M += 3;
            continue t;
          }
        }
      }
    }, d.prototype.clip = function(i, t, n, r, a, f, l, p) {
      var u = p, o = !1, h = null;
      l.length % 4 >= 2 ? (h = p, p = this.scratch) : h = this.scratch, h.length = 0, h.push(i), h.push(t), h.push(n), h.push(r), h.push(a), h.push(f), h.push(i), h.push(t), p.length = 0;
      for (var v = l, c = l.length - 4, y = 0; ; y += 2) {
        for (var M = v[y], g = v[y + 1], w = v[y + 2], E = v[y + 3], x = M - w, S = g - E, m = h, A = h.length - 2, I = p.length, T = 0; T < A; T += 2) {
          var O = m[T], R = m[T + 1], D = m[T + 2], B = m[T + 3], P = x * (B - E) - S * (D - w) > 0;
          if (x * (R - E) - S * (O - w) > 0) {
            if (P) {
              p.push(D), p.push(B);
              continue;
            }
            var C = B - R, k = D - O, U = C * (w - M) - k * (E - g);
            if (Math.abs(U) > 1e-6) {
              var V = (k * (g - R) - C * (M - O)) / U;
              p.push(M + (w - M) * V), p.push(g + (E - g) * V);
            } else
              p.push(M), p.push(g);
          } else if (P) {
            var C = B - R, k = D - O, U = C * (w - M) - k * (E - g);
            if (Math.abs(U) > 1e-6) {
              var V = (k * (g - R) - C * (M - O)) / U;
              p.push(M + (w - M) * V), p.push(g + (E - g) * V);
            } else
              p.push(M), p.push(g);
            p.push(D), p.push(B);
          }
          o = !0;
        }
        if (I == p.length)
          return u.length = 0, !0;
        if (p.push(p[0]), p.push(p[1]), y == c)
          break;
        var j = p;
        p = h, p.length = 0, h = j;
      }
      if (u != p) {
        u.length = 0;
        for (var y = 0, Y = p.length - 2; y < Y; y++)
          u[y] = p[y];
      } else
        u.length = u.length - 2;
      return o;
    }, d.makeClockwise = function(i) {
      for (var t = i, n = i.length, r = t[n - 2] * t[1] - t[0] * t[n - 1], a = 0, f = 0, l = 0, p = 0, u = 0, o = n - 3; u < o; u += 2)
        a = t[u], f = t[u + 1], l = t[u + 2], p = t[u + 3], r += a * p - l * f;
      if (!(r < 0))
        for (var u = 0, h = n - 2, o = n >> 1; u < o; u += 2) {
          var v = t[u], c = t[u + 1], y = h - u;
          t[u] = t[y], t[u + 1] = t[y + 1], t[y] = v, t[y + 1] = c;
        }
    }, d;
  })();
  s.SkeletonClipping = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d() {
      this.bones = new Array(), this.slots = new Array(), this.skins = new Array(), this.events = new Array(), this.animations = new Array(), this.ikConstraints = new Array(), this.transformConstraints = new Array(), this.pathConstraints = new Array(), this.fps = 0;
    }
    return d.prototype.findBone = function(i) {
      if (i == null)
        throw new Error("boneName cannot be null.");
      for (var t = this.bones, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findBoneIndex = function(i) {
      if (i == null)
        throw new Error("boneName cannot be null.");
      for (var t = this.bones, n = 0, r = t.length; n < r; n++)
        if (t[n].name == i)
          return n;
      return -1;
    }, d.prototype.findSlot = function(i) {
      if (i == null)
        throw new Error("slotName cannot be null.");
      for (var t = this.slots, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findSlotIndex = function(i) {
      if (i == null)
        throw new Error("slotName cannot be null.");
      for (var t = this.slots, n = 0, r = t.length; n < r; n++)
        if (t[n].name == i)
          return n;
      return -1;
    }, d.prototype.findSkin = function(i) {
      if (i == null)
        throw new Error("skinName cannot be null.");
      for (var t = this.skins, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findEvent = function(i) {
      if (i == null)
        throw new Error("eventDataName cannot be null.");
      for (var t = this.events, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findAnimation = function(i) {
      if (i == null)
        throw new Error("animationName cannot be null.");
      for (var t = this.animations, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findIkConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.ikConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findTransformConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.transformConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findPathConstraint = function(i) {
      if (i == null)
        throw new Error("constraintName cannot be null.");
      for (var t = this.pathConstraints, n = 0, r = t.length; n < r; n++) {
        var a = t[n];
        if (a.name == i)
          return a;
      }
      return null;
    }, d.prototype.findPathConstraintIndex = function(i) {
      if (i == null)
        throw new Error("pathConstraintName cannot be null.");
      for (var t = this.pathConstraints, n = 0, r = t.length; n < r; n++)
        if (t[n].name == i)
          return n;
      return -1;
    }, d;
  })();
  s.SkeletonData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function i(t) {
      this.scale = 1, this.linkedMeshes = new Array(), this.attachmentLoader = t;
    }
    return i.prototype.readSkeletonData = function(t) {
      var n = this.scale, r = new s.SkeletonData(), a = typeof t == "string" ? JSON.parse(t) : t, f = a.skeleton;
      if (f != null) {
        if (r.hash = f.hash, r.version = f.spine, r.version == "3.8.75")
          throw new Error("Unsupported skeleton data, please export with a newer version of Spine.");
        r.x = f.x, r.y = f.y, r.width = f.width, r.height = f.height, r.fps = f.fps, r.imagesPath = f.images;
      }
      if (a.bones)
        for (var l = 0; l < a.bones.length; l++) {
          var p = a.bones[l], u = null, o = this.getValue(p, "parent", null);
          if (o != null && (u = r.findBone(o), u == null))
            throw new Error("Parent bone not found: " + o);
          var h = new s.BoneData(r.bones.length, p.name, u);
          h.length = this.getValue(p, "length", 0) * n, h.x = this.getValue(p, "x", 0) * n, h.y = this.getValue(p, "y", 0) * n, h.rotation = this.getValue(p, "rotation", 0), h.scaleX = this.getValue(p, "scaleX", 1), h.scaleY = this.getValue(p, "scaleY", 1), h.shearX = this.getValue(p, "shearX", 0), h.shearY = this.getValue(p, "shearY", 0), h.transformMode = i.transformModeFromString(this.getValue(p, "transform", "normal")), h.skinRequired = this.getValue(p, "skin", !1), r.bones.push(h);
        }
      if (a.slots)
        for (var l = 0; l < a.slots.length; l++) {
          var v = a.slots[l], c = v.name, y = v.bone, M = r.findBone(y);
          if (M == null)
            throw new Error("Slot bone not found: " + y);
          var h = new s.SlotData(r.slots.length, c, M), g = this.getValue(v, "color", null);
          g != null && h.color.setFromString(g);
          var w = this.getValue(v, "dark", null);
          w != null && (h.darkColor = new s.Color(1, 1, 1, 1), h.darkColor.setFromString(w)), h.attachmentName = this.getValue(v, "attachment", null), h.blendMode = i.blendModeFromString(this.getValue(v, "blend", "normal")), r.slots.push(h);
        }
      if (a.ik)
        for (var l = 0; l < a.ik.length; l++) {
          var E = a.ik[l], h = new s.IkConstraintData(E.name);
          h.order = this.getValue(E, "order", 0), h.skinRequired = this.getValue(E, "skin", !1);
          for (var x = 0; x < E.bones.length; x++) {
            var y = E.bones[x], S = r.findBone(y);
            if (S == null)
              throw new Error("IK bone not found: " + y);
            h.bones.push(S);
          }
          var m = E.target;
          if (h.target = r.findBone(m), h.target == null)
            throw new Error("IK target bone not found: " + m);
          h.mix = this.getValue(E, "mix", 1), h.softness = this.getValue(E, "softness", 0) * n, h.bendDirection = this.getValue(E, "bendPositive", !0) ? 1 : -1, h.compress = this.getValue(E, "compress", !1), h.stretch = this.getValue(E, "stretch", !1), h.uniform = this.getValue(E, "uniform", !1), r.ikConstraints.push(h);
        }
      if (a.transform)
        for (var l = 0; l < a.transform.length; l++) {
          var E = a.transform[l], h = new s.TransformConstraintData(E.name);
          h.order = this.getValue(E, "order", 0), h.skinRequired = this.getValue(E, "skin", !1);
          for (var x = 0; x < E.bones.length; x++) {
            var y = E.bones[x], S = r.findBone(y);
            if (S == null)
              throw new Error("Transform constraint bone not found: " + y);
            h.bones.push(S);
          }
          var m = E.target;
          if (h.target = r.findBone(m), h.target == null)
            throw new Error("Transform constraint target bone not found: " + m);
          h.local = this.getValue(E, "local", !1), h.relative = this.getValue(E, "relative", !1), h.offsetRotation = this.getValue(E, "rotation", 0), h.offsetX = this.getValue(E, "x", 0) * n, h.offsetY = this.getValue(E, "y", 0) * n, h.offsetScaleX = this.getValue(E, "scaleX", 0), h.offsetScaleY = this.getValue(E, "scaleY", 0), h.offsetShearY = this.getValue(E, "shearY", 0), h.rotateMix = this.getValue(E, "rotateMix", 1), h.translateMix = this.getValue(E, "translateMix", 1), h.scaleMix = this.getValue(E, "scaleMix", 1), h.shearMix = this.getValue(E, "shearMix", 1), r.transformConstraints.push(h);
        }
      if (a.path)
        for (var l = 0; l < a.path.length; l++) {
          var E = a.path[l], h = new s.PathConstraintData(E.name);
          h.order = this.getValue(E, "order", 0), h.skinRequired = this.getValue(E, "skin", !1);
          for (var x = 0; x < E.bones.length; x++) {
            var y = E.bones[x], S = r.findBone(y);
            if (S == null)
              throw new Error("Transform constraint bone not found: " + y);
            h.bones.push(S);
          }
          var m = E.target;
          if (h.target = r.findSlot(m), h.target == null)
            throw new Error("Path target slot not found: " + m);
          h.positionMode = i.positionModeFromString(this.getValue(E, "positionMode", "percent")), h.spacingMode = i.spacingModeFromString(this.getValue(E, "spacingMode", "length")), h.rotateMode = i.rotateModeFromString(this.getValue(E, "rotateMode", "tangent")), h.offsetRotation = this.getValue(E, "rotation", 0), h.position = this.getValue(E, "position", 0), h.positionMode == s.PositionMode.Fixed && (h.position *= n), h.spacing = this.getValue(E, "spacing", 0), (h.spacingMode == s.SpacingMode.Length || h.spacingMode == s.SpacingMode.Fixed) && (h.spacing *= n), h.rotateMix = this.getValue(E, "rotateMix", 1), h.translateMix = this.getValue(E, "translateMix", 1), r.pathConstraints.push(h);
        }
      if (a.skins)
        for (var l = 0; l < a.skins.length; l++) {
          var A = a.skins[l], I = new s.Skin(A.name);
          if (A.bones)
            for (var T = 0; T < A.bones.length; T++) {
              var S = r.findBone(A.bones[T]);
              if (S == null)
                throw new Error("Skin bone not found: " + A.bones[l]);
              I.bones.push(S);
            }
          if (A.ik)
            for (var T = 0; T < A.ik.length; T++) {
              var O = r.findIkConstraint(A.ik[T]);
              if (O == null)
                throw new Error("Skin IK constraint not found: " + A.ik[l]);
              I.constraints.push(O);
            }
          if (A.transform)
            for (var T = 0; T < A.transform.length; T++) {
              var O = r.findTransformConstraint(A.transform[T]);
              if (O == null)
                throw new Error("Skin transform constraint not found: " + A.transform[l]);
              I.constraints.push(O);
            }
          if (A.path)
            for (var T = 0; T < A.path.length; T++) {
              var O = r.findPathConstraint(A.path[T]);
              if (O == null)
                throw new Error("Skin path constraint not found: " + A.path[l]);
              I.constraints.push(O);
            }
          for (var c in A.attachments) {
            var R = r.findSlot(c);
            if (R == null)
              throw new Error("Slot not found: " + c);
            var v = A.attachments[c];
            for (var D in v) {
              var B = this.readAttachment(v[D], I, R.index, D, r);
              B != null && I.setAttachment(R.index, D, B);
            }
          }
          r.skins.push(I), I.name == "default" && (r.defaultSkin = I);
        }
      for (var l = 0, P = this.linkedMeshes.length; l < P; l++) {
        var C = this.linkedMeshes[l], I = C.skin == null ? r.defaultSkin : r.findSkin(C.skin);
        if (I == null)
          throw new Error("Skin not found: " + C.skin);
        var k = I.getAttachment(C.slotIndex, C.parent);
        if (k == null)
          throw new Error("Parent mesh not found: " + C.parent);
        C.mesh.deformAttachment = C.inheritDeform ? k : C.mesh, C.mesh.setParentMesh(k), C.mesh.updateUVs();
      }
      if (this.linkedMeshes.length = 0, a.events)
        for (var U in a.events) {
          var V = a.events[U], h = new s.EventData(U);
          h.intValue = this.getValue(V, "int", 0), h.floatValue = this.getValue(V, "float", 0), h.stringValue = this.getValue(V, "string", ""), h.audioPath = this.getValue(V, "audio", null), h.audioPath != null && (h.volume = this.getValue(V, "volume", 1), h.balance = this.getValue(V, "balance", 0)), r.events.push(h);
        }
      if (a.animations)
        for (var j in a.animations) {
          var Y = a.animations[j];
          this.readAnimation(Y, j, r);
        }
      return r;
    }, i.prototype.readAttachment = function(t, n, r, a, f) {
      var l = this.scale;
      a = this.getValue(t, "name", a);
      var p = this.getValue(t, "type", "region");
      switch (p) {
        case "region": {
          var u = this.getValue(t, "path", a), o = this.attachmentLoader.newRegionAttachment(n, a, u);
          if (o == null)
            return null;
          o.path = u, o.x = this.getValue(t, "x", 0) * l, o.y = this.getValue(t, "y", 0) * l, o.scaleX = this.getValue(t, "scaleX", 1), o.scaleY = this.getValue(t, "scaleY", 1), o.rotation = this.getValue(t, "rotation", 0), o.width = t.width * l, o.height = t.height * l;
          var h = this.getValue(t, "color", null);
          return h != null && o.color.setFromString(h), o.updateOffset(), o;
        }
        case "boundingbox": {
          var v = this.attachmentLoader.newBoundingBoxAttachment(n, a);
          if (v == null)
            return null;
          this.readVertices(t, v, t.vertexCount << 1);
          var h = this.getValue(t, "color", null);
          return h != null && v.color.setFromString(h), v;
        }
        case "mesh":
        case "linkedmesh": {
          var u = this.getValue(t, "path", a), c = this.attachmentLoader.newMeshAttachment(n, a, u);
          if (c == null)
            return null;
          c.path = u;
          var h = this.getValue(t, "color", null);
          h != null && c.color.setFromString(h), c.width = this.getValue(t, "width", 0) * l, c.height = this.getValue(t, "height", 0) * l;
          var y = this.getValue(t, "parent", null);
          if (y != null)
            return this.linkedMeshes.push(new d(c, this.getValue(t, "skin", null), r, y, this.getValue(t, "deform", !0))), c;
          var M = t.uvs;
          return this.readVertices(t, c, M.length), c.triangles = t.triangles, c.regionUVs = M, c.updateUVs(), c.edges = this.getValue(t, "edges", null), c.hullLength = this.getValue(t, "hull", 0) * 2, c;
        }
        case "path": {
          var u = this.attachmentLoader.newPathAttachment(n, a);
          if (u == null)
            return null;
          u.closed = this.getValue(t, "closed", !1), u.constantSpeed = this.getValue(t, "constantSpeed", !0);
          var g = t.vertexCount;
          this.readVertices(t, u, g << 1);
          for (var w = s.Utils.newArray(g / 3, 0), E = 0; E < t.lengths.length; E++)
            w[E] = t.lengths[E] * l;
          u.lengths = w;
          var h = this.getValue(t, "color", null);
          return h != null && u.color.setFromString(h), u;
        }
        case "point": {
          var x = this.attachmentLoader.newPointAttachment(n, a);
          if (x == null)
            return null;
          x.x = this.getValue(t, "x", 0) * l, x.y = this.getValue(t, "y", 0) * l, x.rotation = this.getValue(t, "rotation", 0);
          var h = this.getValue(t, "color", null);
          return h != null && x.color.setFromString(h), x;
        }
        case "clipping": {
          var S = this.attachmentLoader.newClippingAttachment(n, a);
          if (S == null)
            return null;
          var m = this.getValue(t, "end", null);
          if (m != null) {
            var A = f.findSlot(m);
            if (A == null)
              throw new Error("Clipping end slot not found: " + m);
            S.endSlot = A;
          }
          var g = t.vertexCount;
          this.readVertices(t, S, g << 1);
          var h = this.getValue(t, "color", null);
          return h != null && S.color.setFromString(h), S;
        }
      }
      return null;
    }, i.prototype.readVertices = function(t, n, r) {
      var a = this.scale;
      n.worldVerticesLength = r;
      var f = t.vertices;
      if (r == f.length) {
        var l = s.Utils.toFloatArray(f);
        if (a != 1)
          for (var p = 0, u = f.length; p < u; p++)
            l[p] *= a;
        n.vertices = l;
        return;
      }
      for (var o = new Array(), h = new Array(), p = 0, u = f.length; p < u; ) {
        var v = f[p++];
        h.push(v);
        for (var c = p + v * 4; p < c; p += 4)
          h.push(f[p]), o.push(f[p + 1] * a), o.push(f[p + 2] * a), o.push(f[p + 3]);
      }
      n.bones = h, n.vertices = s.Utils.toFloatArray(o);
    }, i.prototype.readAnimation = function(t, n, r) {
      var a = this.scale, f = new Array(), l = 0;
      if (t.slots)
        for (var p in t.slots) {
          var u = t.slots[p], o = r.findSlotIndex(p);
          if (o == -1)
            throw new Error("Slot not found: " + p);
          for (var h in u) {
            var v = u[h];
            if (h == "attachment") {
              var c = new s.AttachmentTimeline(v.length);
              c.slotIndex = o;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M];
                c.setFrame(y++, this.getValue(g, "time", 0), g.name);
              }
              f.push(c), l = Math.max(l, c.frames[c.getFrameCount() - 1]);
            } else if (h == "color") {
              var c = new s.ColorTimeline(v.length);
              c.slotIndex = o;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M], w = new s.Color();
                w.setFromString(g.color), c.setFrame(y, this.getValue(g, "time", 0), w.r, w.g, w.b, w.a), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.ColorTimeline.ENTRIES]);
            } else if (h == "twoColor") {
              var c = new s.TwoColorTimeline(v.length);
              c.slotIndex = o;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M], E = new s.Color(), x = new s.Color();
                E.setFromString(g.light), x.setFromString(g.dark), c.setFrame(y, this.getValue(g, "time", 0), E.r, E.g, E.b, E.a, x.r, x.g, x.b), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.TwoColorTimeline.ENTRIES]);
            } else
              throw new Error("Invalid timeline type for a slot: " + h + " (" + p + ")");
          }
        }
      if (t.bones)
        for (var S in t.bones) {
          var m = t.bones[S], A = r.findBoneIndex(S);
          if (A == -1)
            throw new Error("Bone not found: " + S);
          for (var h in m) {
            var v = m[h];
            if (h === "rotate") {
              var c = new s.RotateTimeline(v.length);
              c.boneIndex = A;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M];
                c.setFrame(y, this.getValue(g, "time", 0), this.getValue(g, "angle", 0)), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.RotateTimeline.ENTRIES]);
            } else if (h === "translate" || h === "scale" || h === "shear") {
              var c = null, I = 1, T = 0;
              h === "scale" ? (c = new s.ScaleTimeline(v.length), T = 1) : h === "shear" ? c = new s.ShearTimeline(v.length) : (c = new s.TranslateTimeline(v.length), I = a), c.boneIndex = A;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M], O = this.getValue(g, "x", T), R = this.getValue(g, "y", T);
                c.setFrame(y, this.getValue(g, "time", 0), O * I, R * I), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.TranslateTimeline.ENTRIES]);
            } else
              throw new Error("Invalid timeline type for a bone: " + h + " (" + S + ")");
          }
        }
      if (t.ik)
        for (var D in t.ik) {
          var B = t.ik[D], P = r.findIkConstraint(D), c = new s.IkConstraintTimeline(B.length);
          c.ikConstraintIndex = r.ikConstraints.indexOf(P);
          for (var y = 0, M = 0; M < B.length; M++) {
            var g = B[M];
            c.setFrame(y, this.getValue(g, "time", 0), this.getValue(g, "mix", 1), this.getValue(g, "softness", 0) * a, this.getValue(g, "bendPositive", !0) ? 1 : -1, this.getValue(g, "compress", !1), this.getValue(g, "stretch", !1)), this.readCurve(g, c, y), y++;
          }
          f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.IkConstraintTimeline.ENTRIES]);
        }
      if (t.transform)
        for (var D in t.transform) {
          var B = t.transform[D], P = r.findTransformConstraint(D), c = new s.TransformConstraintTimeline(B.length);
          c.transformConstraintIndex = r.transformConstraints.indexOf(P);
          for (var y = 0, M = 0; M < B.length; M++) {
            var g = B[M];
            c.setFrame(y, this.getValue(g, "time", 0), this.getValue(g, "rotateMix", 1), this.getValue(g, "translateMix", 1), this.getValue(g, "scaleMix", 1), this.getValue(g, "shearMix", 1)), this.readCurve(g, c, y), y++;
          }
          f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.TransformConstraintTimeline.ENTRIES]);
        }
      if (t.path)
        for (var D in t.path) {
          var B = t.path[D], C = r.findPathConstraintIndex(D);
          if (C == -1)
            throw new Error("Path constraint not found: " + D);
          var k = r.pathConstraints[C];
          for (var h in B) {
            var v = B[h];
            if (h === "position" || h === "spacing") {
              var c = null, I = 1;
              h === "spacing" ? (c = new s.PathConstraintSpacingTimeline(v.length), (k.spacingMode == s.SpacingMode.Length || k.spacingMode == s.SpacingMode.Fixed) && (I = a)) : (c = new s.PathConstraintPositionTimeline(v.length), k.positionMode == s.PositionMode.Fixed && (I = a)), c.pathConstraintIndex = C;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M];
                c.setFrame(y, this.getValue(g, "time", 0), this.getValue(g, h, 0) * I), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.PathConstraintPositionTimeline.ENTRIES]);
            } else if (h === "mix") {
              var c = new s.PathConstraintMixTimeline(v.length);
              c.pathConstraintIndex = C;
              for (var y = 0, M = 0; M < v.length; M++) {
                var g = v[M];
                c.setFrame(y, this.getValue(g, "time", 0), this.getValue(g, "rotateMix", 1), this.getValue(g, "translateMix", 1)), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[(c.getFrameCount() - 1) * s.PathConstraintMixTimeline.ENTRIES]);
            }
          }
        }
      if (t.deform)
        for (var U in t.deform) {
          var V = t.deform[U], j = r.findSkin(U);
          if (j == null)
            throw new Error("Skin not found: " + U);
          for (var p in V) {
            var u = V[p], o = r.findSlotIndex(p);
            if (o == -1)
              throw new Error("Slot not found: " + u.name);
            for (var h in u) {
              var v = u[h], Y = j.getAttachment(o, h);
              if (Y == null)
                throw new Error("Deform attachment not found: " + v.name);
              var X = Y.bones != null, _ = Y.vertices, W = X ? _.length / 3 * 2 : _.length, c = new s.DeformTimeline(v.length);
              c.slotIndex = o, c.attachment = Y;
              for (var y = 0, N = 0; N < v.length; N++) {
                var g = v[N], L = void 0, G = this.getValue(g, "vertices", null);
                if (G == null)
                  L = X ? s.Utils.newFloatArray(W) : _;
                else {
                  L = s.Utils.newFloatArray(W);
                  var z = this.getValue(g, "offset", 0);
                  if (s.Utils.arrayCopy(G, 0, L, z, G.length), a != 1)
                    for (var M = z, Z = M + G.length; M < Z; M++)
                      L[M] *= a;
                  if (!X)
                    for (var M = 0; M < W; M++)
                      L[M] += _[M];
                }
                c.setFrame(y, this.getValue(g, "time", 0), L), this.readCurve(g, c, y), y++;
              }
              f.push(c), l = Math.max(l, c.frames[c.getFrameCount() - 1]);
            }
          }
        }
      var q = t.drawOrder;
      if (q == null && (q = t.draworder), q != null) {
        for (var c = new s.DrawOrderTimeline(q.length), Q = r.slots.length, y = 0, N = 0; N < q.length; N++) {
          var tt = q[N], J = null, at = this.getValue(tt, "offsets", null);
          if (at != null) {
            J = s.Utils.newArray(Q, -1);
            for (var nt = s.Utils.newArray(Q - at.length, 0), ft = 0, dt = 0, M = 0; M < at.length; M++) {
              var st = at[M], o = r.findSlotIndex(st.slot);
              if (o == -1)
                throw new Error("Slot not found: " + st.slot);
              for (; ft != o; )
                nt[dt++] = ft++;
              J[ft + st.offset] = ft++;
            }
            for (; ft < Q; )
              nt[dt++] = ft++;
            for (var M = Q - 1; M >= 0; M--)
              J[M] == -1 && (J[M] = nt[--dt]);
          }
          c.setFrame(y++, this.getValue(tt, "time", 0), J);
        }
        f.push(c), l = Math.max(l, c.frames[c.getFrameCount() - 1]);
      }
      if (t.events) {
        for (var c = new s.EventTimeline(t.events.length), y = 0, M = 0; M < t.events.length; M++) {
          var vt = t.events[M], ot = r.findEvent(vt.name);
          if (ot == null)
            throw new Error("Event not found: " + vt.name);
          var lt = new s.Event(s.Utils.toSinglePrecision(this.getValue(vt, "time", 0)), ot);
          lt.intValue = this.getValue(vt, "int", ot.intValue), lt.floatValue = this.getValue(vt, "float", ot.floatValue), lt.stringValue = this.getValue(vt, "string", ot.stringValue), lt.data.audioPath != null && (lt.volume = this.getValue(vt, "volume", 1), lt.balance = this.getValue(vt, "balance", 0)), c.setFrame(y++, lt);
        }
        f.push(c), l = Math.max(l, c.frames[c.getFrameCount() - 1]);
      }
      if (isNaN(l))
        throw new Error("Error while parsing animation, duration is NaN");
      r.animations.push(new s.Animation(n, f, l));
    }, i.prototype.readCurve = function(t, n, r) {
      if (t.hasOwnProperty("curve"))
        if (t.curve == "stepped")
          n.setStepped(r);
        else {
          var a = t.curve;
          n.setCurve(r, a, this.getValue(t, "c2", 0), this.getValue(t, "c3", 1), this.getValue(t, "c4", 1));
        }
    }, i.prototype.getValue = function(t, n, r) {
      return t[n] !== void 0 ? t[n] : r;
    }, i.blendModeFromString = function(t) {
      if (t = t.toLowerCase(), t == "normal")
        return s.BlendMode.Normal;
      if (t == "additive")
        return s.BlendMode.Additive;
      if (t == "multiply")
        return s.BlendMode.Multiply;
      if (t == "screen")
        return s.BlendMode.Screen;
      throw new Error("Unknown blend mode: " + t);
    }, i.positionModeFromString = function(t) {
      if (t = t.toLowerCase(), t == "fixed")
        return s.PositionMode.Fixed;
      if (t == "percent")
        return s.PositionMode.Percent;
      throw new Error("Unknown position mode: " + t);
    }, i.spacingModeFromString = function(t) {
      if (t = t.toLowerCase(), t == "length")
        return s.SpacingMode.Length;
      if (t == "fixed")
        return s.SpacingMode.Fixed;
      if (t == "percent")
        return s.SpacingMode.Percent;
      throw new Error("Unknown position mode: " + t);
    }, i.rotateModeFromString = function(t) {
      if (t = t.toLowerCase(), t == "tangent")
        return s.RotateMode.Tangent;
      if (t == "chain")
        return s.RotateMode.Chain;
      if (t == "chainscale")
        return s.RotateMode.ChainScale;
      throw new Error("Unknown rotate mode: " + t);
    }, i.transformModeFromString = function(t) {
      if (t = t.toLowerCase(), t == "normal")
        return s.TransformMode.Normal;
      if (t == "onlytranslation")
        return s.TransformMode.OnlyTranslation;
      if (t == "norotationorreflection")
        return s.TransformMode.NoRotationOrReflection;
      if (t == "noscale")
        return s.TransformMode.NoScale;
      if (t == "noscaleorreflection")
        return s.TransformMode.NoScaleOrReflection;
      throw new Error("Unknown transform mode: " + t);
    }, i;
  })();
  s.SkeletonJson = e;
  var d = /* @__PURE__ */ (function() {
    function i(t, n, r, a, f) {
      this.mesh = t, this.skin = n, this.slotIndex = r, this.parent = a, this.inheritDeform = f;
    }
    return i;
  })();
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function i(t, n, r) {
      this.slotIndex = t, this.name = n, this.attachment = r;
    }
    return i;
  })();
  s.SkinEntry = e;
  var d = (function() {
    function i(t) {
      if (this.attachments = new Array(), this.bones = Array(), this.constraints = new Array(), t == null)
        throw new Error("name cannot be null.");
      this.name = t;
    }
    return i.prototype.setAttachment = function(t, n, r) {
      if (r == null)
        throw new Error("attachment cannot be null.");
      var a = this.attachments;
      t >= a.length && (a.length = t + 1), a[t] || (a[t] = {}), a[t][n] = r;
    }, i.prototype.addSkin = function(t) {
      for (var n = 0; n < t.bones.length; n++) {
        for (var r = t.bones[n], a = !1, f = 0; f < this.bones.length; f++)
          if (this.bones[f] == r) {
            a = !0;
            break;
          }
        a || this.bones.push(r);
      }
      for (var n = 0; n < t.constraints.length; n++) {
        for (var l = t.constraints[n], a = !1, f = 0; f < this.constraints.length; f++)
          if (this.constraints[f] == l) {
            a = !0;
            break;
          }
        a || this.constraints.push(l);
      }
      for (var p = t.getAttachments(), n = 0; n < p.length; n++) {
        var u = p[n];
        this.setAttachment(u.slotIndex, u.name, u.attachment);
      }
    }, i.prototype.copySkin = function(t) {
      for (var n = 0; n < t.bones.length; n++) {
        for (var r = t.bones[n], a = !1, f = 0; f < this.bones.length; f++)
          if (this.bones[f] == r) {
            a = !0;
            break;
          }
        a || this.bones.push(r);
      }
      for (var n = 0; n < t.constraints.length; n++) {
        for (var l = t.constraints[n], a = !1, f = 0; f < this.constraints.length; f++)
          if (this.constraints[f] == l) {
            a = !0;
            break;
          }
        a || this.constraints.push(l);
      }
      for (var p = t.getAttachments(), n = 0; n < p.length; n++) {
        var u = p[n];
        u.attachment != null && (u.attachment instanceof s.MeshAttachment ? (u.attachment = u.attachment.newLinkedMesh(), this.setAttachment(u.slotIndex, u.name, u.attachment)) : (u.attachment = u.attachment.copy(), this.setAttachment(u.slotIndex, u.name, u.attachment)));
      }
    }, i.prototype.getAttachment = function(t, n) {
      var r = this.attachments[t];
      return r ? r[n] : null;
    }, i.prototype.removeAttachment = function(t, n) {
      var r = this.attachments[t];
      r && (r[n] = null);
    }, i.prototype.getAttachments = function() {
      for (var t = new Array(), n = 0; n < this.attachments.length; n++) {
        var r = this.attachments[n];
        if (r)
          for (var a in r) {
            var f = r[a];
            f && t.push(new e(n, a, f));
          }
      }
      return t;
    }, i.prototype.getAttachmentsForSlot = function(t, n) {
      var r = this.attachments[t];
      if (r)
        for (var a in r) {
          var f = r[a];
          f && n.push(new e(t, a, f));
        }
    }, i.prototype.clear = function() {
      this.attachments.length = 0, this.bones.length = 0, this.constraints.length = 0;
    }, i.prototype.attachAll = function(t, n) {
      for (var r = 0, a = 0; a < t.slots.length; a++) {
        var f = t.slots[a], l = f.getAttachment();
        if (l && r < n.attachments.length) {
          var p = n.attachments[r];
          for (var u in p) {
            var o = p[u];
            if (l == o) {
              var h = this.getAttachment(r, u);
              h != null && f.setAttachment(h);
              break;
            }
          }
        }
        r++;
      }
    }, i;
  })();
  s.Skin = d;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      if (this.deform = new Array(), i == null)
        throw new Error("data cannot be null.");
      if (t == null)
        throw new Error("bone cannot be null.");
      this.data = i, this.bone = t, this.color = new s.Color(), this.darkColor = i.darkColor == null ? null : new s.Color(), this.setToSetupPose();
    }
    return d.prototype.getSkeleton = function() {
      return this.bone.skeleton;
    }, d.prototype.getAttachment = function() {
      return this.attachment;
    }, d.prototype.setAttachment = function(i) {
      this.attachment != i && (this.attachment = i, this.attachmentTime = this.bone.skeleton.time, this.deform.length = 0);
    }, d.prototype.setAttachmentTime = function(i) {
      this.attachmentTime = this.bone.skeleton.time - i;
    }, d.prototype.getAttachmentTime = function() {
      return this.bone.skeleton.time - this.attachmentTime;
    }, d.prototype.setToSetupPose = function() {
      this.color.setFromColor(this.data.color), this.darkColor != null && this.darkColor.setFromColor(this.data.darkColor), this.data.attachmentName == null ? this.attachment = null : (this.attachment = null, this.setAttachment(this.bone.skeleton.getAttachment(this.data.index, this.data.attachmentName)));
    }, d;
  })();
  s.Slot = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function d(i, t, n) {
      if (this.color = new s.Color(1, 1, 1, 1), i < 0)
        throw new Error("index must be >= 0.");
      if (t == null)
        throw new Error("name cannot be null.");
      if (n == null)
        throw new Error("boneData cannot be null.");
      this.index = i, this.name = t, this.boneData = n;
    }
    return d;
  })();
  s.SlotData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function r(a) {
      this._image = a;
    }
    return r.prototype.getImage = function() {
      return this._image;
    }, r.filterFromString = function(a) {
      switch (a.toLowerCase()) {
        case "nearest":
          return d.Nearest;
        case "linear":
          return d.Linear;
        case "mipmap":
          return d.MipMap;
        case "mipmapnearestnearest":
          return d.MipMapNearestNearest;
        case "mipmaplinearnearest":
          return d.MipMapLinearNearest;
        case "mipmapnearestlinear":
          return d.MipMapNearestLinear;
        case "mipmaplinearlinear":
          return d.MipMapLinearLinear;
        default:
          throw new Error("Unknown texture filter " + a);
      }
    }, r.wrapFromString = function(a) {
      switch (a.toLowerCase()) {
        case "mirroredtepeat":
          return i.MirroredRepeat;
        case "clamptoedge":
          return i.ClampToEdge;
        case "repeat":
          return i.Repeat;
        default:
          throw new Error("Unknown texture wrap " + a);
      }
    }, r;
  })();
  s.Texture = e;
  var d;
  (function(r) {
    r[r.Nearest = 9728] = "Nearest", r[r.Linear = 9729] = "Linear", r[r.MipMap = 9987] = "MipMap", r[r.MipMapNearestNearest = 9984] = "MipMapNearestNearest", r[r.MipMapLinearNearest = 9985] = "MipMapLinearNearest", r[r.MipMapNearestLinear = 9986] = "MipMapNearestLinear", r[r.MipMapLinearLinear = 9987] = "MipMapLinearLinear";
  })(d = s.TextureFilter || (s.TextureFilter = {}));
  var i;
  (function(r) {
    r[r.MirroredRepeat = 33648] = "MirroredRepeat", r[r.ClampToEdge = 33071] = "ClampToEdge", r[r.Repeat = 10497] = "Repeat";
  })(i = s.TextureWrap || (s.TextureWrap = {}));
  var t = /* @__PURE__ */ (function() {
    function r() {
      this.u = 0, this.v = 0, this.u2 = 0, this.v2 = 0, this.width = 0, this.height = 0, this.rotate = !1, this.offsetX = 0, this.offsetY = 0, this.originalWidth = 0, this.originalHeight = 0;
    }
    return r;
  })();
  s.TextureRegion = t;
  var n = (function(r) {
    $(a, r);
    function a() {
      return r !== null && r.apply(this, arguments) || this;
    }
    return a.prototype.setFilters = function(f, l) {
    }, a.prototype.setWraps = function(f, l) {
    }, a.prototype.dispose = function() {
    }, a;
  })(e);
  s.FakeTexture = n;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function n(r, a) {
      this.pages = new Array(), this.regions = new Array(), this.load(r, a);
    }
    return n.prototype.load = function(r, a) {
      if (a == null)
        throw new Error("textureLoader cannot be null.");
      for (var f = new d(r), l = new Array(4), p = null; ; ) {
        var u = f.readLine();
        if (u == null)
          break;
        if (u = u.trim(), u.length == 0)
          p = null;
        else if (p) {
          var h = new t();
          h.name = u, h.page = p;
          var v = f.readValue();
          v.toLocaleLowerCase() == "true" ? h.degrees = 90 : v.toLocaleLowerCase() == "false" ? h.degrees = 0 : h.degrees = parseFloat(v), h.rotate = h.degrees == 90, f.readTuple(l);
          var c = parseInt(l[0]), y = parseInt(l[1]);
          f.readTuple(l);
          var M = parseInt(l[0]), g = parseInt(l[1]);
          h.u = c / p.width, h.v = y / p.height, h.rotate ? (h.u2 = (c + g) / p.width, h.v2 = (y + M) / p.height) : (h.u2 = (c + M) / p.width, h.v2 = (y + g) / p.height), h.x = c, h.y = y, h.width = Math.abs(M), h.height = Math.abs(g), f.readTuple(l) == 4 && f.readTuple(l) == 4 && f.readTuple(l), h.originalWidth = parseInt(l[0]), h.originalHeight = parseInt(l[1]), f.readTuple(l), h.offsetX = parseInt(l[0]), h.offsetY = parseInt(l[1]), h.index = parseInt(f.readValue()), h.texture = p.texture, this.regions.push(h);
        } else {
          p = new i(), p.name = u, f.readTuple(l) == 2 && (p.width = parseInt(l[0]), p.height = parseInt(l[1]), f.readTuple(l)), f.readTuple(l), p.minFilter = s.Texture.filterFromString(l[0]), p.magFilter = s.Texture.filterFromString(l[1]);
          var o = f.readValue();
          p.uWrap = s.TextureWrap.ClampToEdge, p.vWrap = s.TextureWrap.ClampToEdge, o == "x" ? p.uWrap = s.TextureWrap.Repeat : o == "y" ? p.vWrap = s.TextureWrap.Repeat : o == "xy" && (p.uWrap = p.vWrap = s.TextureWrap.Repeat), p.texture = a(u), p.texture.setFilters(p.minFilter, p.magFilter), p.texture.setWraps(p.uWrap, p.vWrap), p.width = p.texture.getImage().width, p.height = p.texture.getImage().height, this.pages.push(p);
        }
      }
    }, n.prototype.findRegion = function(r) {
      for (var a = 0; a < this.regions.length; a++)
        if (this.regions[a].name == r)
          return this.regions[a];
      return null;
    }, n.prototype.dispose = function() {
      for (var r = 0; r < this.pages.length; r++)
        this.pages[r].texture.dispose();
    }, n;
  })();
  s.TextureAtlas = e;
  var d = (function() {
    function n(r) {
      this.index = 0, this.lines = r.split(/\r\n|\r|\n/);
    }
    return n.prototype.readLine = function() {
      return this.index >= this.lines.length ? null : this.lines[this.index++];
    }, n.prototype.readValue = function() {
      var r = this.readLine(), a = r.indexOf(":");
      if (a == -1)
        throw new Error("Invalid line: " + r);
      return r.substring(a + 1).trim();
    }, n.prototype.readTuple = function(r) {
      var a = this.readLine(), f = a.indexOf(":");
      if (f == -1)
        throw new Error("Invalid line: " + a);
      for (var l = 0, p = f + 1; l < 3; l++) {
        var u = a.indexOf(",", p);
        if (u == -1)
          break;
        r[l] = a.substr(p, u - p).trim(), p = u + 1;
      }
      return r[l] = a.substring(p).trim(), l + 1;
    }, n;
  })(), i = /* @__PURE__ */ (function() {
    function n() {
    }
    return n;
  })();
  s.TextureAtlasPage = i;
  var t = (function(n) {
    $(r, n);
    function r() {
      return n !== null && n.apply(this, arguments) || this;
    }
    return r;
  })(s.TextureRegion);
  s.TextureAtlasRegion = t;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      if (this.rotateMix = 0, this.translateMix = 0, this.scaleMix = 0, this.shearMix = 0, this.temp = new s.Vector2(), this.active = !1, i == null)
        throw new Error("data cannot be null.");
      if (t == null)
        throw new Error("skeleton cannot be null.");
      this.data = i, this.rotateMix = i.rotateMix, this.translateMix = i.translateMix, this.scaleMix = i.scaleMix, this.shearMix = i.shearMix, this.bones = new Array();
      for (var n = 0; n < i.bones.length; n++)
        this.bones.push(t.findBone(i.bones[n].name));
      this.target = t.findBone(i.target.name);
    }
    return d.prototype.isActive = function() {
      return this.active;
    }, d.prototype.apply = function() {
      this.update();
    }, d.prototype.update = function() {
      this.data.local ? this.data.relative ? this.applyRelativeLocal() : this.applyAbsoluteLocal() : this.data.relative ? this.applyRelativeWorld() : this.applyAbsoluteWorld();
    }, d.prototype.applyAbsoluteWorld = function() {
      for (var i = this.rotateMix, t = this.translateMix, n = this.scaleMix, r = this.shearMix, a = this.target, f = a.a, l = a.b, p = a.c, u = a.d, o = f * u - l * p > 0 ? s.MathUtils.degRad : -s.MathUtils.degRad, h = this.data.offsetRotation * o, v = this.data.offsetShearY * o, c = this.bones, y = 0, M = c.length; y < M; y++) {
        var g = c[y], w = !1;
        if (i != 0) {
          var E = g.a, x = g.b, S = g.c, m = g.d, A = Math.atan2(p, f) - Math.atan2(S, E) + h;
          A > s.MathUtils.PI ? A -= s.MathUtils.PI2 : A < -s.MathUtils.PI && (A += s.MathUtils.PI2), A *= i;
          var I = Math.cos(A), T = Math.sin(A);
          g.a = I * E - T * S, g.b = I * x - T * m, g.c = T * E + I * S, g.d = T * x + I * m, w = !0;
        }
        if (t != 0) {
          var O = this.temp;
          a.localToWorld(O.set(this.data.offsetX, this.data.offsetY)), g.worldX += (O.x - g.worldX) * t, g.worldY += (O.y - g.worldY) * t, w = !0;
        }
        if (n > 0) {
          var R = Math.sqrt(g.a * g.a + g.c * g.c), D = Math.sqrt(f * f + p * p);
          R > 1e-5 && (R = (R + (D - R + this.data.offsetScaleX) * n) / R), g.a *= R, g.c *= R, R = Math.sqrt(g.b * g.b + g.d * g.d), D = Math.sqrt(l * l + u * u), R > 1e-5 && (R = (R + (D - R + this.data.offsetScaleY) * n) / R), g.b *= R, g.d *= R, w = !0;
        }
        if (r > 0) {
          var x = g.b, m = g.d, B = Math.atan2(m, x), A = Math.atan2(u, l) - Math.atan2(p, f) - (B - Math.atan2(g.c, g.a));
          A > s.MathUtils.PI ? A -= s.MathUtils.PI2 : A < -s.MathUtils.PI && (A += s.MathUtils.PI2), A = B + (A + v) * r;
          var R = Math.sqrt(x * x + m * m);
          g.b = Math.cos(A) * R, g.d = Math.sin(A) * R, w = !0;
        }
        w && (g.appliedValid = !1);
      }
    }, d.prototype.applyRelativeWorld = function() {
      for (var i = this.rotateMix, t = this.translateMix, n = this.scaleMix, r = this.shearMix, a = this.target, f = a.a, l = a.b, p = a.c, u = a.d, o = f * u - l * p > 0 ? s.MathUtils.degRad : -s.MathUtils.degRad, h = this.data.offsetRotation * o, v = this.data.offsetShearY * o, c = this.bones, y = 0, M = c.length; y < M; y++) {
        var g = c[y], w = !1;
        if (i != 0) {
          var E = g.a, x = g.b, S = g.c, m = g.d, A = Math.atan2(p, f) + h;
          A > s.MathUtils.PI ? A -= s.MathUtils.PI2 : A < -s.MathUtils.PI && (A += s.MathUtils.PI2), A *= i;
          var I = Math.cos(A), T = Math.sin(A);
          g.a = I * E - T * S, g.b = I * x - T * m, g.c = T * E + I * S, g.d = T * x + I * m, w = !0;
        }
        if (t != 0) {
          var O = this.temp;
          a.localToWorld(O.set(this.data.offsetX, this.data.offsetY)), g.worldX += O.x * t, g.worldY += O.y * t, w = !0;
        }
        if (n > 0) {
          var R = (Math.sqrt(f * f + p * p) - 1 + this.data.offsetScaleX) * n + 1;
          g.a *= R, g.c *= R, R = (Math.sqrt(l * l + u * u) - 1 + this.data.offsetScaleY) * n + 1, g.b *= R, g.d *= R, w = !0;
        }
        if (r > 0) {
          var A = Math.atan2(u, l) - Math.atan2(p, f);
          A > s.MathUtils.PI ? A -= s.MathUtils.PI2 : A < -s.MathUtils.PI && (A += s.MathUtils.PI2);
          var x = g.b, m = g.d;
          A = Math.atan2(m, x) + (A - s.MathUtils.PI / 2 + v) * r;
          var R = Math.sqrt(x * x + m * m);
          g.b = Math.cos(A) * R, g.d = Math.sin(A) * R, w = !0;
        }
        w && (g.appliedValid = !1);
      }
    }, d.prototype.applyAbsoluteLocal = function() {
      var i = this.rotateMix, t = this.translateMix, n = this.scaleMix, r = this.shearMix, a = this.target;
      a.appliedValid || a.updateAppliedTransform();
      for (var f = this.bones, l = 0, p = f.length; l < p; l++) {
        var u = f[l];
        u.appliedValid || u.updateAppliedTransform();
        var o = u.arotation;
        if (i != 0) {
          var h = a.arotation - o + this.data.offsetRotation;
          h -= (16384 - (16384.499999999996 - h / 360 | 0)) * 360, o += h * i;
        }
        var v = u.ax, c = u.ay;
        t != 0 && (v += (a.ax - v + this.data.offsetX) * t, c += (a.ay - c + this.data.offsetY) * t);
        var y = u.ascaleX, M = u.ascaleY;
        n != 0 && (y > 1e-5 && (y = (y + (a.ascaleX - y + this.data.offsetScaleX) * n) / y), M > 1e-5 && (M = (M + (a.ascaleY - M + this.data.offsetScaleY) * n) / M));
        var g = u.ashearY;
        if (r != 0) {
          var h = a.ashearY - g + this.data.offsetShearY;
          h -= (16384 - (16384.499999999996 - h / 360 | 0)) * 360, u.shearY += h * r;
        }
        u.updateWorldTransformWith(v, c, o, y, M, u.ashearX, g);
      }
    }, d.prototype.applyRelativeLocal = function() {
      var i = this.rotateMix, t = this.translateMix, n = this.scaleMix, r = this.shearMix, a = this.target;
      a.appliedValid || a.updateAppliedTransform();
      for (var f = this.bones, l = 0, p = f.length; l < p; l++) {
        var u = f[l];
        u.appliedValid || u.updateAppliedTransform();
        var o = u.arotation;
        i != 0 && (o += (a.arotation + this.data.offsetRotation) * i);
        var h = u.ax, v = u.ay;
        t != 0 && (h += (a.ax + this.data.offsetX) * t, v += (a.ay + this.data.offsetY) * t);
        var c = u.ascaleX, y = u.ascaleY;
        n != 0 && (c > 1e-5 && (c *= (a.ascaleX - 1 + this.data.offsetScaleX) * n + 1), y > 1e-5 && (y *= (a.ascaleY - 1 + this.data.offsetScaleY) * n + 1));
        var M = u.ashearY;
        r != 0 && (M += (a.ashearY + this.data.offsetShearY) * r), u.updateWorldTransformWith(h, v, o, c, y, u.ashearX, M);
      }
    }, d;
  })();
  s.TransformConstraint = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t, 0, !1) || this;
      return n.bones = new Array(), n.rotateMix = 0, n.translateMix = 0, n.scaleMix = 0, n.shearMix = 0, n.offsetRotation = 0, n.offsetX = 0, n.offsetY = 0, n.offsetScaleX = 0, n.offsetScaleY = 0, n.offsetShearY = 0, n.relative = !1, n.local = !1, n;
    }
    return i;
  })(s.ConstraintData);
  s.TransformConstraintData = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d() {
      this.convexPolygons = new Array(), this.convexPolygonsIndices = new Array(), this.indicesArray = new Array(), this.isConcaveArray = new Array(), this.triangles = new Array(), this.polygonPool = new s.Pool(function() {
        return new Array();
      }), this.polygonIndicesPool = new s.Pool(function() {
        return new Array();
      });
    }
    return d.prototype.triangulate = function(i) {
      var t = i, n = i.length >> 1, r = this.indicesArray;
      r.length = 0;
      for (var a = 0; a < n; a++)
        r[a] = a;
      var f = this.isConcaveArray;
      f.length = 0;
      for (var a = 0, l = n; a < l; ++a)
        f[a] = d.isConcave(a, n, t, r);
      var p = this.triangles;
      for (p.length = 0; n > 3; ) {
        for (var u = n - 1, a = 0, o = 1; ; ) {
          t: if (!f[a]) {
            for (var h = r[u] << 1, v = r[a] << 1, c = r[o] << 1, y = t[h], M = t[h + 1], g = t[v], w = t[v + 1], E = t[c], x = t[c + 1], S = (o + 1) % n; S != u; S = (S + 1) % n)
              if (f[S]) {
                var m = r[S] << 1, A = t[m], I = t[m + 1];
                if (d.positiveArea(E, x, y, M, A, I) && d.positiveArea(y, M, g, w, A, I) && d.positiveArea(g, w, E, x, A, I))
                  break t;
              }
            break;
          }
          if (o == 0) {
            do {
              if (!f[a])
                break;
              a--;
            } while (a > 0);
            break;
          }
          u = a, a = o, o = (o + 1) % n;
        }
        p.push(r[(n + a - 1) % n]), p.push(r[a]), p.push(r[(a + 1) % n]), r.splice(a, 1), f.splice(a, 1), n--;
        var T = (n + a - 1) % n, O = a == n ? 0 : a;
        f[T] = d.isConcave(T, n, t, r), f[O] = d.isConcave(O, n, t, r);
      }
      return n == 3 && (p.push(r[2]), p.push(r[0]), p.push(r[1])), p;
    }, d.prototype.decompose = function(i, t) {
      var n = i, r = this.convexPolygons;
      this.polygonPool.freeAll(r), r.length = 0;
      var a = this.convexPolygonsIndices;
      this.polygonIndicesPool.freeAll(a), a.length = 0;
      var f = this.polygonIndicesPool.obtain();
      f.length = 0;
      var l = this.polygonPool.obtain();
      l.length = 0;
      for (var p = -1, u = 0, o = 0, h = t.length; o < h; o += 3) {
        var v = t[o] << 1, c = t[o + 1] << 1, y = t[o + 2] << 1, M = n[v], g = n[v + 1], w = n[c], E = n[c + 1], x = n[y], S = n[y + 1], m = !1;
        if (p == v) {
          var A = l.length - 4, I = d.winding(l[A], l[A + 1], l[A + 2], l[A + 3], x, S), T = d.winding(x, S, l[0], l[1], l[2], l[3]);
          I == u && T == u && (l.push(x), l.push(S), f.push(y), m = !0);
        }
        m || (l.length > 0 ? (r.push(l), a.push(f)) : (this.polygonPool.free(l), this.polygonIndicesPool.free(f)), l = this.polygonPool.obtain(), l.length = 0, l.push(M), l.push(g), l.push(w), l.push(E), l.push(x), l.push(S), f = this.polygonIndicesPool.obtain(), f.length = 0, f.push(v), f.push(c), f.push(y), u = d.winding(M, g, w, E, x, S), p = v);
      }
      l.length > 0 && (r.push(l), a.push(f));
      for (var o = 0, h = r.length; o < h; o++)
        if (f = a[o], f.length != 0) {
          var O = f[0], R = f[f.length - 1];
          l = r[o];
          for (var A = l.length - 4, D = l[A], B = l[A + 1], P = l[A + 2], C = l[A + 3], k = l[0], U = l[1], V = l[2], j = l[3], Y = d.winding(D, B, P, C, k, U), X = 0; X < h; X++)
            if (X != o) {
              var _ = a[X];
              if (_.length == 3) {
                var W = _[0], N = _[1], L = _[2], G = r[X], x = G[G.length - 2], S = G[G.length - 1];
                if (!(W != O || N != R)) {
                  var I = d.winding(D, B, P, C, x, S), T = d.winding(x, S, k, U, V, j);
                  I == Y && T == Y && (G.length = 0, _.length = 0, l.push(x), l.push(S), f.push(L), D = P, B = C, P = x, C = S, X = 0);
                }
              }
            }
        }
      for (var o = r.length - 1; o >= 0; o--)
        l = r[o], l.length == 0 && (r.splice(o, 1), this.polygonPool.free(l), f = a[o], a.splice(o, 1), this.polygonIndicesPool.free(f));
      return r;
    }, d.isConcave = function(i, t, n, r) {
      var a = r[(t + i - 1) % t] << 1, f = r[i] << 1, l = r[(i + 1) % t] << 1;
      return !this.positiveArea(n[a], n[a + 1], n[f], n[f + 1], n[l], n[l + 1]);
    }, d.positiveArea = function(i, t, n, r, a, f) {
      return i * (f - r) + n * (t - f) + a * (r - t) >= 0;
    }, d.winding = function(i, t, n, r, a, f) {
      var l = n - i, p = r - t;
      return a * p - f * l + l * t - i * p >= 0 ? 1 : -1;
    }, d;
  })();
  s.Triangulator = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function h() {
      this.array = new Array();
    }
    return h.prototype.add = function(v) {
      var c = this.contains(v);
      return this.array[v | 0] = v | 0, !c;
    }, h.prototype.contains = function(v) {
      return this.array[v | 0] != null;
    }, h.prototype.remove = function(v) {
      this.array[v | 0] = void 0;
    }, h.prototype.clear = function() {
      this.array.length = 0;
    }, h;
  })();
  s.IntSet = e;
  var d = (function() {
    function h(v, c, y, M) {
      v === void 0 && (v = 0), c === void 0 && (c = 0), y === void 0 && (y = 0), M === void 0 && (M = 0), this.r = v, this.g = c, this.b = y, this.a = M;
    }
    return h.prototype.set = function(v, c, y, M) {
      return this.r = v, this.g = c, this.b = y, this.a = M, this.clamp(), this;
    }, h.prototype.setFromColor = function(v) {
      return this.r = v.r, this.g = v.g, this.b = v.b, this.a = v.a, this;
    }, h.prototype.setFromString = function(v) {
      return v = v.charAt(0) == "#" ? v.substr(1) : v, this.r = parseInt(v.substr(0, 2), 16) / 255, this.g = parseInt(v.substr(2, 2), 16) / 255, this.b = parseInt(v.substr(4, 2), 16) / 255, this.a = (v.length != 8 ? 255 : parseInt(v.substr(6, 2), 16)) / 255, this;
    }, h.prototype.add = function(v, c, y, M) {
      return this.r += v, this.g += c, this.b += y, this.a += M, this.clamp(), this;
    }, h.prototype.clamp = function() {
      return this.r < 0 ? this.r = 0 : this.r > 1 && (this.r = 1), this.g < 0 ? this.g = 0 : this.g > 1 && (this.g = 1), this.b < 0 ? this.b = 0 : this.b > 1 && (this.b = 1), this.a < 0 ? this.a = 0 : this.a > 1 && (this.a = 1), this;
    }, h.rgba8888ToColor = function(v, c) {
      v.r = ((c & 4278190080) >>> 24) / 255, v.g = ((c & 16711680) >>> 16) / 255, v.b = ((c & 65280) >>> 8) / 255, v.a = (c & 255) / 255;
    }, h.rgb888ToColor = function(v, c) {
      v.r = ((c & 16711680) >>> 16) / 255, v.g = ((c & 65280) >>> 8) / 255, v.b = (c & 255) / 255;
    }, h.WHITE = new h(1, 1, 1, 1), h.RED = new h(1, 0, 0, 1), h.GREEN = new h(0, 1, 0, 1), h.BLUE = new h(0, 0, 1, 1), h.MAGENTA = new h(1, 0, 1, 1), h;
  })();
  s.Color = d;
  var i = (function() {
    function h() {
    }
    return h.clamp = function(v, c, y) {
      return v < c ? c : v > y ? y : v;
    }, h.cosDeg = function(v) {
      return Math.cos(v * h.degRad);
    }, h.sinDeg = function(v) {
      return Math.sin(v * h.degRad);
    }, h.signum = function(v) {
      return v > 0 ? 1 : v < 0 ? -1 : 0;
    }, h.toInt = function(v) {
      return v > 0 ? Math.floor(v) : Math.ceil(v);
    }, h.cbrt = function(v) {
      var c = Math.pow(Math.abs(v), 0.3333333333333333);
      return v < 0 ? -c : c;
    }, h.randomTriangular = function(v, c) {
      return h.randomTriangularWith(v, c, (v + c) * 0.5);
    }, h.randomTriangularWith = function(v, c, y) {
      var M = Math.random(), g = c - v;
      return M <= (y - v) / g ? v + Math.sqrt(M * g * (y - v)) : c - Math.sqrt((1 - M) * g * (c - y));
    }, h.PI = 3.1415927, h.PI2 = h.PI * 2, h.radiansToDegrees = 180 / h.PI, h.radDeg = h.radiansToDegrees, h.degreesToRadians = h.PI / 180, h.degRad = h.degreesToRadians, h;
  })();
  s.MathUtils = i;
  var t = (function() {
    function h() {
    }
    return h.prototype.apply = function(v, c, y) {
      return v + (c - v) * this.applyInternal(y);
    }, h;
  })();
  s.Interpolation = t;
  var n = (function(h) {
    $(v, h);
    function v(c) {
      var y = h.call(this) || this;
      return y.power = 2, y.power = c, y;
    }
    return v.prototype.applyInternal = function(c) {
      return c <= 0.5 ? Math.pow(c * 2, this.power) / 2 : Math.pow((c - 1) * 2, this.power) / (this.power % 2 == 0 ? -2 : 2) + 1;
    }, v;
  })(t);
  s.Pow = n;
  var r = (function(h) {
    $(v, h);
    function v(c) {
      return h.call(this, c) || this;
    }
    return v.prototype.applyInternal = function(c) {
      return Math.pow(c - 1, this.power) * (this.power % 2 == 0 ? -1 : 1) + 1;
    }, v;
  })(n);
  s.PowOut = r;
  var a = (function() {
    function h() {
    }
    return h.arrayCopy = function(v, c, y, M, g) {
      for (var w = c, E = M; w < c + g; w++, E++)
        y[E] = v[w];
    }, h.setArraySize = function(v, c, y) {
      y === void 0 && (y = 0);
      var M = v.length;
      if (M == c)
        return v;
      if (v.length = c, M < c)
        for (var g = M; g < c; g++)
          v[g] = y;
      return v;
    }, h.ensureArrayCapacity = function(v, c, y) {
      return y === void 0 && (y = 0), v.length >= c ? v : h.setArraySize(v, c, y);
    }, h.newArray = function(v, c) {
      for (var y = new Array(v), M = 0; M < v; M++)
        y[M] = c;
      return y;
    }, h.newFloatArray = function(v) {
      if (h.SUPPORTS_TYPED_ARRAYS)
        return new Float32Array(v);
      for (var c = new Array(v), y = 0; y < c.length; y++)
        c[y] = 0;
      return c;
    }, h.newShortArray = function(v) {
      if (h.SUPPORTS_TYPED_ARRAYS)
        return new Int16Array(v);
      for (var c = new Array(v), y = 0; y < c.length; y++)
        c[y] = 0;
      return c;
    }, h.toFloatArray = function(v) {
      return h.SUPPORTS_TYPED_ARRAYS ? new Float32Array(v) : v;
    }, h.toSinglePrecision = function(v) {
      return h.SUPPORTS_TYPED_ARRAYS ? Math.fround(v) : v;
    }, h.webkit602BugfixHelper = function(v, c) {
    }, h.contains = function(v, c, y) {
      for (var M = 0; M < v.length; M++)
        if (v[M] == c)
          return !0;
      return !1;
    }, h.SUPPORTS_TYPED_ARRAYS = typeof Float32Array < "u", h;
  })();
  s.Utils = a;
  var f = (function() {
    function h() {
    }
    return h.logBones = function(v) {
      for (var c = 0; c < v.bones.length; c++) {
        var y = v.bones[c];
        console.log(y.data.name + ", " + y.a + ", " + y.b + ", " + y.c + ", " + y.d + ", " + y.worldX + ", " + y.worldY);
      }
    }, h;
  })();
  s.DebugUtils = f;
  var l = (function() {
    function h(v) {
      this.items = new Array(), this.instantiator = v;
    }
    return h.prototype.obtain = function() {
      return this.items.length > 0 ? this.items.pop() : this.instantiator();
    }, h.prototype.free = function(v) {
      v.reset && v.reset(), this.items.push(v);
    }, h.prototype.freeAll = function(v) {
      for (var c = 0; c < v.length; c++)
        this.free(v[c]);
    }, h.prototype.clear = function() {
      this.items.length = 0;
    }, h;
  })();
  s.Pool = l;
  var p = (function() {
    function h(v, c) {
      v === void 0 && (v = 0), c === void 0 && (c = 0), this.x = v, this.y = c;
    }
    return h.prototype.set = function(v, c) {
      return this.x = v, this.y = c, this;
    }, h.prototype.length = function() {
      var v = this.x, c = this.y;
      return Math.sqrt(v * v + c * c);
    }, h.prototype.normalize = function() {
      var v = this.length();
      return v != 0 && (this.x /= v, this.y /= v), this;
    }, h;
  })();
  s.Vector2 = p;
  var u = (function() {
    function h() {
      this.maxDelta = 0.064, this.framesPerSecond = 0, this.delta = 0, this.totalTime = 0, this.lastTime = Date.now() / 1e3, this.frameCount = 0, this.frameTime = 0;
    }
    return h.prototype.update = function() {
      var v = Date.now() / 1e3;
      this.delta = v - this.lastTime, this.frameTime += this.delta, this.totalTime += this.delta, this.delta > this.maxDelta && (this.delta = this.maxDelta), this.lastTime = v, this.frameCount++, this.frameTime > 1 && (this.framesPerSecond = this.frameCount / this.frameTime, this.frameTime = 0, this.frameCount = 0);
    }, h;
  })();
  s.TimeKeeper = u;
  var o = (function() {
    function h(v) {
      v === void 0 && (v = 32), this.addedValues = 0, this.lastValue = 0, this.mean = 0, this.dirty = !0, this.values = new Array(v);
    }
    return h.prototype.hasEnoughData = function() {
      return this.addedValues >= this.values.length;
    }, h.prototype.addValue = function(v) {
      this.addedValues < this.values.length && this.addedValues++, this.values[this.lastValue++] = v, this.lastValue > this.values.length - 1 && (this.lastValue = 0), this.dirty = !0;
    }, h.prototype.getMean = function() {
      if (this.hasEnoughData()) {
        if (this.dirty) {
          for (var v = 0, c = 0; c < this.values.length; c++)
            v += this.values[c];
          this.mean = v / this.values.length, this.dirty = !1;
        }
        return this.mean;
      } else
        return 0;
    }, h;
  })();
  s.WindowedMean = o;
})(F || (F = {}));
(function() {
  Math.fround || (Math.fround = /* @__PURE__ */ (function(s) {
    return function(e) {
      return s[0] = e, s[0];
    };
  })(new Float32Array(1)));
})();
var F;
(function(s) {
  var e = /* @__PURE__ */ (function() {
    function i(t) {
      if (t == null)
        throw new Error("name cannot be null.");
      this.name = t;
    }
    return i;
  })();
  s.Attachment = e;
  var d = (function(i) {
    $(t, i);
    function t(n) {
      var r = i.call(this, n) || this;
      return r.id = (t.nextID++ & 65535) << 11, r.worldVerticesLength = 0, r.deformAttachment = r, r;
    }
    return t.prototype.computeWorldVertices = function(n, r, a, f, l, p) {
      a = l + (a >> 1) * p;
      var u = n.bone.skeleton, o = n.deform, h = this.vertices, v = this.bones;
      if (v == null) {
        o.length > 0 && (h = o);
        for (var c = n.bone, y = c.worldX, M = c.worldY, g = c.a, w = c.b, E = c.c, x = c.d, S = r, m = l; m < a; S += 2, m += p) {
          var A = h[S], I = h[S + 1];
          f[m] = A * g + I * w + y, f[m + 1] = A * E + I * x + M;
        }
        return;
      }
      for (var T = 0, O = 0, R = 0; R < r; R += 2) {
        var D = v[T];
        T += D + 1, O += D;
      }
      var B = u.bones;
      if (o.length == 0)
        for (var m = l, w = O * 3; m < a; m += p) {
          var P = 0, C = 0, D = v[T++];
          for (D += T; T < D; T++, w += 3) {
            var c = B[v[T]], A = h[w], I = h[w + 1], k = h[w + 2];
            P += (A * c.a + I * c.b + c.worldX) * k, C += (A * c.c + I * c.d + c.worldY) * k;
          }
          f[m] = P, f[m + 1] = C;
        }
      else
        for (var U = o, m = l, w = O * 3, V = O << 1; m < a; m += p) {
          var P = 0, C = 0, D = v[T++];
          for (D += T; T < D; T++, w += 3, V += 2) {
            var c = B[v[T]], A = h[w] + U[V], I = h[w + 1] + U[V + 1], k = h[w + 2];
            P += (A * c.a + I * c.b + c.worldX) * k, C += (A * c.c + I * c.d + c.worldY) * k;
          }
          f[m] = P, f[m + 1] = C;
        }
    }, t.prototype.copyTo = function(n) {
      this.bones != null ? (n.bones = new Array(this.bones.length), s.Utils.arrayCopy(this.bones, 0, n.bones, 0, this.bones.length)) : n.bones = null, this.vertices != null ? (n.vertices = s.Utils.newFloatArray(this.vertices.length), s.Utils.arrayCopy(this.vertices, 0, n.vertices, 0, this.vertices.length)) : n.vertices = null, n.worldVerticesLength = this.worldVerticesLength, n.deformAttachment = this.deformAttachment;
    }, t.nextID = 0, t;
  })(e);
  s.VertexAttachment = d;
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    e[e.Region = 0] = "Region", e[e.BoundingBox = 1] = "BoundingBox", e[e.Mesh = 2] = "Mesh", e[e.LinkedMesh = 3] = "LinkedMesh", e[e.Path = 4] = "Path", e[e.Point = 5] = "Point", e[e.Clipping = 6] = "Clipping";
  })(s.AttachmentType || (s.AttachmentType = {}));
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.color = new s.Color(1, 1, 1, 1), n;
    }
    return i.prototype.copy = function() {
      var t = new i(this.name);
      return this.copyTo(t), t.color.setFromColor(this.color), t;
    }, i;
  })(s.VertexAttachment);
  s.BoundingBoxAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.color = new s.Color(0.2275, 0.2275, 0.8078, 1), n;
    }
    return i.prototype.copy = function() {
      var t = new i(this.name);
      return this.copyTo(t), t.endSlot = this.endSlot, t.color.setFromColor(this.color), t;
    }, i;
  })(s.VertexAttachment);
  s.ClippingAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.color = new s.Color(1, 1, 1, 1), n.tempColor = new s.Color(0, 0, 0, 0), n;
    }
    return i.prototype.updateUVs = function() {
      var t = this.regionUVs;
      (this.uvs == null || this.uvs.length != t.length) && (this.uvs = s.Utils.newFloatArray(t.length));
      var n = this.uvs, r = this.uvs.length, a = this.region.u, f = this.region.v, l = 0, p = 0;
      if (this.region instanceof s.TextureAtlasRegion) {
        var u = this.region, o = u.texture.getImage().width, h = u.texture.getImage().height;
        switch (u.degrees) {
          case 90:
            a -= (u.originalHeight - u.offsetY - u.height) / o, f -= (u.originalWidth - u.offsetX - u.width) / h, l = u.originalHeight / o, p = u.originalWidth / h;
            for (var v = 0; v < r; v += 2)
              n[v] = a + t[v + 1] * l, n[v + 1] = f + (1 - t[v]) * p;
            return;
          case 180:
            a -= (u.originalWidth - u.offsetX - u.width) / o, f -= u.offsetY / h, l = u.originalWidth / o, p = u.originalHeight / h;
            for (var v = 0; v < r; v += 2)
              n[v] = a + (1 - t[v]) * l, n[v + 1] = f + (1 - t[v + 1]) * p;
            return;
          case 270:
            a -= u.offsetY / o, f -= u.offsetX / h, l = u.originalHeight / o, p = u.originalWidth / h;
            for (var v = 0; v < r; v += 2)
              n[v] = a + (1 - t[v + 1]) * l, n[v + 1] = f + t[v] * p;
            return;
        }
        a -= u.offsetX / o, f -= (u.originalHeight - u.offsetY - u.height) / h, l = u.originalWidth / o, p = u.originalHeight / h;
      } else this.region == null ? (a = f = 0, l = p = 1) : (l = this.region.u2 - a, p = this.region.v2 - f);
      for (var v = 0; v < r; v += 2)
        n[v] = a + t[v] * l, n[v + 1] = f + t[v + 1] * p;
    }, i.prototype.getParentMesh = function() {
      return this.parentMesh;
    }, i.prototype.setParentMesh = function(t) {
      this.parentMesh = t, t != null && (this.bones = t.bones, this.vertices = t.vertices, this.worldVerticesLength = t.worldVerticesLength, this.regionUVs = t.regionUVs, this.triangles = t.triangles, this.hullLength = t.hullLength, this.worldVerticesLength = t.worldVerticesLength);
    }, i.prototype.copy = function() {
      if (this.parentMesh != null)
        return this.newLinkedMesh();
      var t = new i(this.name);
      return t.region = this.region, t.path = this.path, t.color.setFromColor(this.color), this.copyTo(t), t.regionUVs = new Array(this.regionUVs.length), s.Utils.arrayCopy(this.regionUVs, 0, t.regionUVs, 0, this.regionUVs.length), t.uvs = new Array(this.uvs.length), s.Utils.arrayCopy(this.uvs, 0, t.uvs, 0, this.uvs.length), t.triangles = new Array(this.triangles.length), s.Utils.arrayCopy(this.triangles, 0, t.triangles, 0, this.triangles.length), t.hullLength = this.hullLength, this.edges != null && (t.edges = new Array(this.edges.length), s.Utils.arrayCopy(this.edges, 0, t.edges, 0, this.edges.length)), t.width = this.width, t.height = this.height, t;
    }, i.prototype.newLinkedMesh = function() {
      var t = new i(this.name);
      return t.region = this.region, t.path = this.path, t.color.setFromColor(this.color), t.deformAttachment = this.deformAttachment, t.setParentMesh(this.parentMesh != null ? this.parentMesh : this), t.updateUVs(), t;
    }, i;
  })(s.VertexAttachment);
  s.MeshAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.closed = !1, n.constantSpeed = !1, n.color = new s.Color(1, 1, 1, 1), n;
    }
    return i.prototype.copy = function() {
      var t = new i(this.name);
      return this.copyTo(t), t.lengths = new Array(this.lengths.length), s.Utils.arrayCopy(this.lengths, 0, t.lengths, 0, this.lengths.length), t.closed = closed, t.constantSpeed = this.constantSpeed, t.color.setFromColor(this.color), t;
    }, i;
  })(s.VertexAttachment);
  s.PathAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.color = new s.Color(0.38, 0.94, 0, 1), n;
    }
    return i.prototype.computeWorldPosition = function(t, n) {
      return n.x = this.x * t.a + this.y * t.b + t.worldX, n.y = this.x * t.c + this.y * t.d + t.worldY, n;
    }, i.prototype.computeWorldRotation = function(t) {
      var n = s.MathUtils.cosDeg(this.rotation), r = s.MathUtils.sinDeg(this.rotation), a = n * t.a + r * t.b, f = n * t.c + r * t.d;
      return Math.atan2(f, a) * s.MathUtils.radDeg;
    }, i.prototype.copy = function() {
      var t = new i(this.name);
      return t.x = this.x, t.y = this.y, t.rotation = this.rotation, t.color.setFromColor(this.color), t;
    }, i;
  })(s.VertexAttachment);
  s.PointAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function(d) {
    $(i, d);
    function i(t) {
      var n = d.call(this, t) || this;
      return n.x = 0, n.y = 0, n.scaleX = 1, n.scaleY = 1, n.rotation = 0, n.width = 0, n.height = 0, n.color = new s.Color(1, 1, 1, 1), n.offset = s.Utils.newFloatArray(8), n.uvs = s.Utils.newFloatArray(8), n.tempColor = new s.Color(1, 1, 1, 1), n;
    }
    return i.prototype.updateOffset = function() {
      var t = this.width / this.region.originalWidth * this.scaleX, n = this.height / this.region.originalHeight * this.scaleY, r = -this.width / 2 * this.scaleX + this.region.offsetX * t, a = -this.height / 2 * this.scaleY + this.region.offsetY * n, f = r + this.region.width * t, l = a + this.region.height * n, p = this.rotation * Math.PI / 180, u = Math.cos(p), o = Math.sin(p), h = r * u + this.x, v = r * o, c = a * u + this.y, y = a * o, M = f * u + this.x, g = f * o, w = l * u + this.y, E = l * o, x = this.offset;
      x[i.OX1] = h - y, x[i.OY1] = c + v, x[i.OX2] = h - E, x[i.OY2] = w + v, x[i.OX3] = M - E, x[i.OY3] = w + g, x[i.OX4] = M - y, x[i.OY4] = c + g;
    }, i.prototype.setRegion = function(t) {
      this.region = t;
      var n = this.uvs;
      t.rotate ? (n[2] = t.u, n[3] = t.v2, n[4] = t.u, n[5] = t.v, n[6] = t.u2, n[7] = t.v, n[0] = t.u2, n[1] = t.v2) : (n[0] = t.u, n[1] = t.v2, n[2] = t.u, n[3] = t.v, n[4] = t.u2, n[5] = t.v, n[6] = t.u2, n[7] = t.v2);
    }, i.prototype.computeWorldVertices = function(t, n, r, a) {
      var f = this.offset, l = t.worldX, p = t.worldY, u = t.a, o = t.b, h = t.c, v = t.d, c = 0, y = 0;
      c = f[i.OX1], y = f[i.OY1], n[r] = c * u + y * o + l, n[r + 1] = c * h + y * v + p, r += a, c = f[i.OX2], y = f[i.OY2], n[r] = c * u + y * o + l, n[r + 1] = c * h + y * v + p, r += a, c = f[i.OX3], y = f[i.OY3], n[r] = c * u + y * o + l, n[r + 1] = c * h + y * v + p, r += a, c = f[i.OX4], y = f[i.OY4], n[r] = c * u + y * o + l, n[r + 1] = c * h + y * v + p;
    }, i.prototype.copy = function() {
      var t = new i(this.name);
      return t.region = this.region, t.rendererObject = this.rendererObject, t.path = this.path, t.x = this.x, t.y = this.y, t.scaleX = this.scaleX, t.scaleY = this.scaleY, t.rotation = this.rotation, t.width = this.width, t.height = this.height, s.Utils.arrayCopy(this.uvs, 0, t.uvs, 0, 8), s.Utils.arrayCopy(this.offset, 0, t.offset, 0, 8), t.color.setFromColor(this.color), t;
    }, i.OX1 = 0, i.OY1 = 1, i.OX2 = 2, i.OY2 = 3, i.OX3 = 4, i.OY3 = 5, i.OX4 = 6, i.OY4 = 7, i.X1 = 0, i.Y1 = 1, i.C1R = 2, i.C1G = 3, i.C1B = 4, i.C1A = 5, i.U1 = 6, i.V1 = 7, i.X2 = 8, i.Y2 = 9, i.C2R = 10, i.C2G = 11, i.C2B = 12, i.C2A = 13, i.U2 = 14, i.V2 = 15, i.X3 = 16, i.Y3 = 17, i.C3R = 18, i.C3G = 19, i.C3B = 20, i.C3A = 21, i.U3 = 22, i.V3 = 23, i.X4 = 24, i.Y4 = 25, i.C4R = 26, i.C4G = 27, i.C4B = 28, i.C4A = 29, i.U4 = 30, i.V4 = 31, i;
  })(s.Attachment);
  s.RegionAttachment = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i, t) {
      this.jitterX = 0, this.jitterY = 0, this.jitterX = i, this.jitterY = t;
    }
    return d.prototype.begin = function(i) {
    }, d.prototype.transform = function(i, t, n, r) {
      i.x += s.MathUtils.randomTriangular(-this.jitterX, this.jitterY), i.y += s.MathUtils.randomTriangular(-this.jitterX, this.jitterY);
    }, d.prototype.end = function() {
    }, d;
  })();
  s.JitterEffect = e;
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i) {
      this.centerX = 0, this.centerY = 0, this.radius = 0, this.angle = 0, this.worldX = 0, this.worldY = 0, this.radius = i;
    }
    return d.prototype.begin = function(i) {
      this.worldX = i.x + this.centerX, this.worldY = i.y + this.centerY;
    }, d.prototype.transform = function(i, t, n, r) {
      var a = this.angle * s.MathUtils.degreesToRadians, f = i.x - this.worldX, l = i.y - this.worldY, p = Math.sqrt(f * f + l * l);
      if (p < this.radius) {
        var u = d.interpolation.apply(0, a, (this.radius - p) / this.radius), o = Math.cos(u), h = Math.sin(u);
        i.x = o * f - h * l + this.worldX, i.y = h * f + o * l + this.worldY;
      }
    }, d.prototype.end = function() {
    }, d.interpolation = new s.PowOut(2), d;
  })();
  s.SwirlEffect = e;
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function(i) {
      $(t, i);
      function t(n, r) {
        return r === void 0 && (r = ""), i.call(this, function(a) {
          return new s.webgl.GLTexture(n, a);
        }, r) || this;
      }
      return t;
    })(s.AssetManager);
    e.AssetManager = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t, n) {
        this.position = new e.Vector3(0, 0, 0), this.direction = new e.Vector3(0, 0, -1), this.up = new e.Vector3(0, 1, 0), this.near = 0, this.far = 100, this.zoom = 1, this.viewportWidth = 0, this.viewportHeight = 0, this.projectionView = new e.Matrix4(), this.inverseProjectionView = new e.Matrix4(), this.projection = new e.Matrix4(), this.view = new e.Matrix4(), this.tmp = new e.Vector3(), this.viewportWidth = t, this.viewportHeight = n, this.update();
      }
      return i.prototype.update = function() {
        var t = this.projection, n = this.view, r = this.projectionView, a = this.inverseProjectionView, f = this.zoom, l = this.viewportWidth, p = this.viewportHeight;
        t.ortho(f * (-l / 2), f * (l / 2), f * (-p / 2), f * (p / 2), this.near, this.far), n.lookAt(this.position, this.direction, this.up), r.set(t.values), r.multiply(n), a.set(r.values).invert();
      }, i.prototype.screenToWorld = function(t, n, r) {
        var a = t.x, f = r - t.y - 1, l = this.tmp;
        return l.x = 2 * a / n - 1, l.y = 2 * f / r - 1, l.z = 2 * t.z - 1, l.project(this.inverseProjectionView), t.set(l.x, l.y, l.z), t;
      }, i.prototype.setViewport = function(t, n) {
        this.viewportWidth = t, this.viewportHeight = n;
      }, i;
    })();
    e.OrthoCamera = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function(i) {
      $(t, i);
      function t(n, r, a) {
        a === void 0 && (a = !1);
        var f = i.call(this, r) || this;
        return f.texture = null, f.boundUnit = 0, f.useMipMaps = !1, f.context = n instanceof e.ManagedWebGLRenderingContext ? n : new e.ManagedWebGLRenderingContext(n), f.useMipMaps = a, f.restore(), f.context.addRestorable(f), f;
      }
      return t.prototype.setFilters = function(n, r) {
        var a = this.context.gl;
        this.bind(), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MIN_FILTER, n), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MAG_FILTER, t.validateMagFilter(r));
      }, t.validateMagFilter = function(n) {
        switch (n) {
          case s.TextureFilter.MipMap:
          case s.TextureFilter.MipMapLinearLinear:
          case s.TextureFilter.MipMapLinearNearest:
          case s.TextureFilter.MipMapNearestLinear:
          case s.TextureFilter.MipMapNearestNearest:
            return s.TextureFilter.Linear;
          default:
            return n;
        }
      }, t.prototype.setWraps = function(n, r) {
        var a = this.context.gl;
        this.bind(), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_S, n), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_T, r);
      }, t.prototype.update = function(n) {
        var r = this.context.gl;
        this.texture || (this.texture = this.context.gl.createTexture()), this.bind(), t.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL && r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), r.texImage2D(r.TEXTURE_2D, 0, r.RGBA, r.RGBA, r.UNSIGNED_BYTE, this._image), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.LINEAR), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, n ? r.LINEAR_MIPMAP_LINEAR : r.LINEAR), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_S, r.CLAMP_TO_EDGE), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_T, r.CLAMP_TO_EDGE), n && r.generateMipmap(r.TEXTURE_2D);
      }, t.prototype.restore = function() {
        this.texture = null, this.update(this.useMipMaps);
      }, t.prototype.bind = function(n) {
        n === void 0 && (n = 0);
        var r = this.context.gl;
        this.boundUnit = n, r.activeTexture(r.TEXTURE0 + n), r.bindTexture(r.TEXTURE_2D, this.texture);
      }, t.prototype.unbind = function() {
        var n = this.context.gl;
        n.activeTexture(n.TEXTURE0 + this.boundUnit), n.bindTexture(n.TEXTURE_2D, null);
      }, t.prototype.dispose = function() {
        this.context.removeRestorable(this);
        var n = this.context.gl;
        n.deleteTexture(this.texture);
      }, t.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL = !1, t;
    })(s.Texture);
    e.GLTexture = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function t(n) {
        this.lastX = 0, this.lastY = 0, this.buttonDown = !1, this.currTouch = null, this.touchesPool = new s.Pool(function() {
          return new s.webgl.Touch(0, 0, 0);
        }), this.listeners = new Array(), this.element = n, this.setupCallbacks(n);
      }
      return t.prototype.setupCallbacks = function(n) {
        var r = this, a = function(p) {
          if (p instanceof MouseEvent) {
            for (var u = n.getBoundingClientRect(), o = p.clientX - u.left, h = p.clientY - u.top, v = r.listeners, c = 0; c < v.length; c++)
              v[c].down && v[c].down(o, h);
            r.lastX = o, r.lastY = h, r.buttonDown = !0, document.addEventListener("mousemove", f), document.addEventListener("mouseup", l);
          }
        }, f = function(p) {
          if (p instanceof MouseEvent) {
            for (var u = n.getBoundingClientRect(), o = p.clientX - u.left, h = p.clientY - u.top, v = r.listeners, c = 0; c < v.length; c++)
              r.buttonDown ? v[c].dragged && v[c].dragged(o, h) : v[c].moved && v[c].moved(o, h);
            r.lastX = o, r.lastY = h;
          }
        }, l = function(p) {
          if (p instanceof MouseEvent) {
            for (var u = n.getBoundingClientRect(), o = p.clientX - u.left, h = p.clientY - u.top, v = r.listeners, c = 0; c < v.length; c++)
              v[c].up && v[c].up(o, h);
            r.lastX = o, r.lastY = h, r.buttonDown = !1, document.removeEventListener("mousemove", f), document.removeEventListener("mouseup", l);
          }
        };
        n.addEventListener("mousedown", a, !0), n.addEventListener("mousemove", f, !0), n.addEventListener("mouseup", l, !0), n.addEventListener("touchstart", function(p) {
          if (r.currTouch == null) {
            for (var u = p.changedTouches, o = 0; o < u.length; o++) {
              var h = u[o], v = n.getBoundingClientRect(), c = h.clientX - v.left, y = h.clientY - v.top;
              r.currTouch = r.touchesPool.obtain(), r.currTouch.identifier = h.identifier, r.currTouch.x = c, r.currTouch.y = y;
              break;
            }
            for (var M = r.listeners, g = 0; g < M.length; g++)
              M[g].down && M[g].down(r.currTouch.x, r.currTouch.y);
            r.lastX = r.currTouch.x, r.lastY = r.currTouch.y, r.buttonDown = !0, p.preventDefault();
          }
        }, !1), n.addEventListener("touchend", function(p) {
          for (var u = p.changedTouches, o = 0; o < u.length; o++) {
            var h = u[o];
            if (r.currTouch.identifier === h.identifier) {
              var v = n.getBoundingClientRect(), c = r.currTouch.x = h.clientX - v.left, y = r.currTouch.y = h.clientY - v.top;
              r.touchesPool.free(r.currTouch);
              for (var M = r.listeners, g = 0; g < M.length; g++)
                M[g].up && M[g].up(c, y);
              r.lastX = c, r.lastY = y, r.buttonDown = !1, r.currTouch = null;
              break;
            }
          }
          p.preventDefault();
        }, !1), n.addEventListener("touchcancel", function(p) {
          for (var u = p.changedTouches, o = 0; o < u.length; o++) {
            var h = u[o];
            if (r.currTouch.identifier === h.identifier) {
              var v = n.getBoundingClientRect(), c = r.currTouch.x = h.clientX - v.left, y = r.currTouch.y = h.clientY - v.top;
              r.touchesPool.free(r.currTouch);
              for (var M = r.listeners, g = 0; g < M.length; g++)
                M[g].up && M[g].up(c, y);
              r.lastX = c, r.lastY = y, r.buttonDown = !1, r.currTouch = null;
              break;
            }
          }
          p.preventDefault();
        }, !1), n.addEventListener("touchmove", function(p) {
          if (r.currTouch != null) {
            for (var u = p.changedTouches, o = 0; o < u.length; o++) {
              var h = u[o];
              if (r.currTouch.identifier === h.identifier) {
                for (var v = n.getBoundingClientRect(), c = h.clientX - v.left, y = h.clientY - v.top, M = r.listeners, g = 0; g < M.length; g++)
                  M[g].dragged && M[g].dragged(c, y);
                r.lastX = r.currTouch.x = c, r.lastY = r.currTouch.y = y;
                break;
              }
            }
            p.preventDefault();
          }
        }, !1);
      }, t.prototype.addListener = function(n) {
        this.listeners.push(n);
      }, t.prototype.removeListener = function(n) {
        var r = this.listeners.indexOf(n);
        r > -1 && this.listeners.splice(r, 1);
      }, t;
    })();
    e.Input = d;
    var i = /* @__PURE__ */ (function() {
      function t(n, r, a) {
        this.identifier = n, this.x = r, this.y = a;
      }
      return t;
    })();
    e.Touch = i;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t) {
        if (this.logo = null, this.spinner = null, this.angle = 0, this.fadeOut = 0, this.timeKeeper = new s.TimeKeeper(), this.backgroundColor = new s.Color(0.135, 0.135, 0.135, 1), this.tempColor = new s.Color(), this.firstDraw = 0, this.renderer = t, this.timeKeeper.maxDelta = 9, i.logoImg === null) {
          var n = navigator.userAgent.indexOf("Safari") > -1;
          i.logoImg = new Image(), i.logoImg.src = i.SPINE_LOGO_DATA, n || (i.logoImg.crossOrigin = "anonymous"), i.logoImg.onload = function(r) {
            i.loaded++;
          }, i.spinnerImg = new Image(), i.spinnerImg.src = i.SPINNER_DATA, n || (i.spinnerImg.crossOrigin = "anonymous"), i.spinnerImg.onload = function(r) {
            i.loaded++;
          };
        }
      }
      return i.prototype.draw = function(t) {
        if (t === void 0 && (t = !1), !(t && this.fadeOut > i.FADE_SECONDS)) {
          this.timeKeeper.update();
          var n = Math.abs(Math.sin(this.timeKeeper.totalTime + 0.75));
          this.angle -= this.timeKeeper.delta / 1.4 * 360 * (1 + 1.5 * Math.pow(n, 5));
          var r = this.renderer, a = r.canvas, f = r.context.gl;
          r.resize(e.ResizeMode.Stretch);
          var l = r.camera.position.x, p = r.camera.position.y;
          if (r.camera.position.set(a.width / 2, a.height / 2, 0), r.camera.viewportWidth = a.width, r.camera.viewportHeight = a.height, !t)
            f.clearColor(this.backgroundColor.r, this.backgroundColor.g, this.backgroundColor.b, this.backgroundColor.a), f.clear(f.COLOR_BUFFER_BIT), this.tempColor.a = 1;
          else {
            if (this.fadeOut += this.timeKeeper.delta * (this.timeKeeper.totalTime < 1 ? 2 : 1), this.fadeOut > i.FADE_SECONDS) {
              r.camera.position.set(l, p, 0);
              return;
            }
            n = 1 - this.fadeOut / i.FADE_SECONDS, this.tempColor.setFromColor(this.backgroundColor), this.tempColor.a = 1 - (n - 1) * (n - 1), r.begin(), r.quad(!0, 0, 0, a.width, 0, a.width, a.height, 0, a.height, this.tempColor, this.tempColor, this.tempColor, this.tempColor), r.end();
          }
          if (this.tempColor.set(1, 1, 1, this.tempColor.a), i.loaded == 2) {
            this.logo === null && (this.logo = new e.GLTexture(r.context, i.logoImg), this.spinner = new e.GLTexture(r.context, i.spinnerImg)), this.logo.update(!1), this.spinner.update(!1);
            var u = this.logo.getImage().width, o = this.logo.getImage().height, h = this.spinner.getImage().width, v = this.spinner.getImage().height;
            r.batcher.setBlendMode(f.SRC_ALPHA, f.ONE_MINUS_SRC_ALPHA), r.begin(), r.drawTexture(this.logo, (a.width - u) / 2, (a.height - o) / 2, u, o, this.tempColor), r.drawTextureRotated(this.spinner, (a.width - h) / 2, (a.height - v) / 2, h, v, h / 2, v / 2, this.angle, this.tempColor), r.end(), r.camera.position.set(l, p, 0);
          }
        }
      }, i.FADE_SECONDS = 1, i.loaded = 0, i.spinnerImg = null, i.logoImg = null, i.SPINNER_DATA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKMAAACjCAYAAADmbK6AAAAACXBIWXMAAAsTAAALEwEAmpwYAAALB2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDIgNzkuMTYwOTI0LCAyMDE3LzA3LzEzLTAxOjA2OjM5ICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxNS41IChXaW5kb3dzKSIgeG1wOkNyZWF0ZURhdGU9IjIwMTYtMDktMDhUMTQ6MjU6MTIrMDI6MDAiIHhtcDpNZXRhZGF0YURhdGU9IjIwMTgtMTEtMTVUMTY6NDA6NTkrMDE6MDAiIHhtcDpNb2RpZnlEYXRlPSIyMDE4LTExLTE1VDE2OjQwOjU5KzAxOjAwIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDpmZDhlNTljMC02NGJjLTIxNGQtODAyZi1jZDlhODJjM2ZjMGMiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDpmYmNmZWJlYS03MjY2LWE0NGQtOTI4NS0wOTJmNGNhYzk4ZWEiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiIHBob3Rvc2hvcDpDb2xvck1vZGU9IjMiIHRpZmY6T3JpZW50YXRpb249IjEiIHRpZmY6WFJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpZUmVzb2x1dGlvbj0iNzIwMDAwLzEwMDAwIiB0aWZmOlJlc29sdXRpb25Vbml0PSIyIiBleGlmOkNvbG9yU3BhY2U9IjY1NTM1IiBleGlmOlBpeGVsWERpbWVuc2lvbj0iMjk3IiBleGlmOlBpeGVsWURpbWVuc2lvbj0iMjQyIj4gPHhtcE1NOkhpc3Rvcnk+IDxyZGY6U2VxPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY3JlYXRlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiIHN0RXZ0OndoZW49IjIwMTYtMDktMDhUMTQ6MjU6MTIrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE1LjUgKFdpbmRvd3MpIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDpiNThlMTlkNi0xYTRjLTQyNDEtODU0ZC01MDVlZjYxMjRhODQiIHN0RXZ0OndoZW49IjIwMTgtMTEtMTVUMTY6NDA6MjMrMDE6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjQ3YzYzYzIwLWJkYjgtYzM0YS1hYzMyLWQ5MDdjOWEyOTA0MCIgc3RFdnQ6d2hlbj0iMjAxOC0xMS0xNVQxNjo0MDo1OSswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6ZmQ4ZTU5YzAtNjRiYy0yMTRkLTgwMmYtY2Q5YTgyYzNmYzBjIiBzdEV2dDp3aGVuPSIyMDE4LTExLTE1VDE2OjQwOjU5KzAxOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDwvcmRmOlNlcT4gPC94bXBNTTpIaXN0b3J5PiA8eG1wTU06RGVyaXZlZEZyb20gc3RSZWY6aW5zdGFuY2VJRD0ieG1wLmlpZDo0N2M2M2MyMC1iZGI4LWMzNGEtYWMzMi1kOTA3YzlhMjkwNDAiIHN0UmVmOmRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDo2OWRmZjljYy01YzFiLWE5NDctOTc3OS03ODgxZjM0ODk3MDMiIHN0UmVmOm9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiLz4gPHBob3Rvc2hvcDpEb2N1bWVudEFuY2VzdG9ycz4gPHJkZjpCYWc+IDxyZGY6bGk+eG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2U8L3JkZjpsaT4gPC9yZGY6QmFnPiA8L3Bob3Rvc2hvcDpEb2N1bWVudEFuY2VzdG9ycz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7qS4aQAAAKZElEQVR42u2de4xVxR3HP8dd3rQryPKo4dGNbtVAQRa1YB93E1tTS7VYqCBiSWhsqGltSx+0xD60tKBorYnNkkBtFUt9xJaGNGlty6EqRAK1KlalshK2C8tzpcIigpz+MbPr5e5y987dM2fv4/tJbjC7v3P2+JvPnTMzZ85MEEURQhQClUpB7gRBAECUYiYwH6gDqoEKoA1oBDYCy4OQJgB92R3yq2S5yRilWASs6CZ0DzA5CNmn/ObOOUpB7kQpRgNLcwj9AHCnMiYZfXIT0C/H2DlRSs0gyeiPaQ6xg4FapUwy+mKUY/wwpUwy+uK4Y/xhpUwy+mKfY3yTUiYZfdHiENsahBxRyiSjL5odYncpXZLRJ3sdYhuVLslYKDKqZpSMBXObVs0oGQumA6OaUTL6Iwg5CBzNMXy7MiYZffNCDjH7g5DdSpVk9M36mGKEZOwxq4Fj3cT8UmmSjEm0Gw8At2UJaQhCtilTeeRWM5EdkmVfOwCIUtQBE4AqILC1ZQuwPgjpSKryWwgy1gfZfjsQ886IKFY2xO9N0jOR69srDOAtzCyYFuCUSrcg6AOcBIYCY4C3gVeT+uNJyvg94GPAxzFjcDuBl4C/AP+UBwXBR4AaYDYwDvgr8Drwi1KScRnwXfut6wNcYT+7Ma97LgX+JRd6jfOAucAXgCvTfl4DvAuMtJVJ0cu41IoYWRHTGWM/1TZmq/2fF8nR14r4U2BQF7+LgMW2k7bY54X4Htr5EvD99s5SlriPArcAY+VGsh1YYDpwMzAgSwy2svhWscpYA/wkx9gKm5S5wBA5kgjnAJcDX7NNpVxcWAZMLUYZJwHDHeKrgXnAdWjZlSS4BLgVuMzRlxt9eeNTxsG2veFyy7gQWAR8Sq54byfeYDssAx3LqLabJldBytgMHMjjuPHAQvTOsU++aJtE/fI4dpevTqZPGV+2veN8+DTwIHCBr29hmVJhJXwA+GAex7cBjxZjm7EFWAL8DfeX39s7NPOy9PKEO7XAV+k8xJYLrcDPgL8Xo4xgJqIuA7bkeXw9ZsBVxMMMYEqex64FfuO7e++bTcAPgD8Bpx2PvRSYKIdi61DOs3edXImAV4Cv2zJsKnYZ24B/AJ+xteRrwAmHBF4mj2JhEnCRg4QnrYh3YZ5NH/J9gUmP5zXYtsdsW+Pl8vffkEex8I5D7HHgGeBhe0dLhKRlbMJM298NXI8Z68rGk8AGeRQLu4DHMGOL2dgJPA78AXguyQvsjScdrTYp2zBDPzfbXl7mmNc64B7MFCbRc/bbfPYHrs343WnbZHsG+BXwZ8y65JS6jOnfwPuBg8BnMQtxjsWsh/0IsNJ2fkR8bAHutbfhG2x7vp9tDzZiFs5/Non2YaHJ2N6OWQf8BxiBeRx4EDPZ9nm544WNVsLtwFWYJ2Wh/fmO3ryw3noHpiv6YyZ5NsuXROhrRypeAv7nfHQJvAOTjbclYuJ3pWcL6YL03rSQjEJIRiEZhZCMQjIKIRmFZBRCMgrJKIRkFJJRCMkoJKMQklFIRiEkoxCSUUhGISSjkIxCSEYhGYWQjEIyCiEZhWQUQjIKySiEZBSSUQjJKCSjEAVCJUAQmCWPoxSjgZuAaZgF348D+zD7ADYDe+2nGWgJQg52dVJvSzOLgqHdmU5ln2IYZou9861Do+x/j8Ss2z7AOrQJWBOEZtetKIrMmt5BEBClWAQsxW3b16OY/QHXA6uD0GzpG0VRPmt6i2KSMeyQrxpYgNl4dCJmV7NcOQEsCULu6ZCR+mAmZiOannAMuC0IWS0Zy0PGKMUCzFZug3p4ullsiJ5obzPOj+H6BgGrohR1KqrSx5bzqhhE7PCvXcY4BZqgoioL4iznunQZq2M8cZXKqSyIs5yr02WsiPHEaiyWSbMxxnNVpMvYFuOJj6mcyoI4y7ktXcbGGE/conIqC+Is58Z0GTfGdNIGzJijKH3W2/KOg43pMi4n//2F92P2KJ4ShCwMQvT4pRwajCFRELIQmGLLf3+ep9pj/TvjCcwI4E5gDp1H0VsxO7k3Zvy7PQjZnXl2DXqXhYydiFKMAcYD44CajH+HZIQfBdYCtwch+854HJh2wkqgFhgGHAaagpAjLhcqGctTxqxOpKgCRgNDMXuK7whCTqU7U9khz3ucAv59xomUe9FVhePGEfs5q1eaQiYKBskoJKMQklFIRiEko5CMQkhGIRmFkIxCMgohGYVkFEIyCskohGQUklEIySiEZBSSUQjJKCSjEJJRSEYhJKOQjEJIRiEZhZCMQjIKIRmFZBSijGXMvIZ+KpZEaF8qeygwHOjb2xdUWQBJqQL6ADOBi4GHMGuGH5Iv3hiG2SJtIWaV4mZgB/AadF6jvVxkvAKzv3UdMNX+bDJm9fx10PV+1qLHIl4P3GLzfh3QBLwKbAZ+DJwuFxkDm5CZmN0Vzsv4/TTMyviVwGOYnRZEPAwBZgDfAC5K+/lo+5kKXAjcBzwPnCz1NuP77LfxO12I2M7FNmFXE+++huVOPfDNDBEz25FzgHuBa4Bzk8x/0jJeCiwCFmP2BsnGh4BbgYFyKDZmZRExnTpbGcywHZySuk0PsbeAG4HZDt+2C6yMb8mjWHgXs+NFd5v09Ac+AYzC7An0EPBKqdSM1wDfBqY7Vvubk263lDhPYHamypVa4MvAHUCq2GvGgcB8YAEwKQ/5nwa33blEVrYDLwJXOhxzLvBJzDhkK/BCMdaMA4C5wF2Y4RrXv7UF+KO9tYh42A08msfoRxVwLfBDYGwxyliLGUMclMexL9rOy075EyvvAKuBlcCbeTa3Pl+MMk7GbP/qyiHg18BWueOFNnu3ymeP8X62h11dbDKm7K3a9Zv7e+BJOeOVRmCNvQO5cgmdt4AueBkH5zCE0FWHpQH4r3zxzlPAw3kcdxg4VmwybnaMfx1YAWxTpyURjtj24wpHuZ7C0yNanzL+FnjZIX4lsEGOJEorcDewKcf4vTb+ZLHJuAeYBxzvJm4/8CPg58AJ+ZE4BzBDNk93k//jwOeAN4qxNw1m5sdV9jZwtlvv48ADujX3GpFtUt0OhPZnJzN63wdtOW7xeSFJPJvehBnBv8/2ricAp2wb8UHgETRvsRDYCiy3IrbPCWi0Mt4BPOf7AoIoivycub5TR/rDmBkjs4Df2fbHJjlQcLwfuNyW13rMXILOkyQ2REUtI5jnnG+mNRFOF3Gh1dlavgozhHUMaLEFGJWImBVnbT4VlYwlSBCYL1iUYgGw6ixhDUHIwo4GmfIrGX3JGKWotj3KbM/cpwQh2yRjYfWmS5EFdD/54ytKk2RMgukxxQjJ2GMm5hAzPEoxRqmSjN6IUgwj9xkr45UxyeiTkQ6x45QuyeiT8x1ia5QuyeiTUaoZJWMxyqiaUTIWzG1aNaNkLJgOzJAoRZVSJhl9McIxfrRSJhl94fq241ClTDL6Yq9jvCYNS0ZvuEwGPopZmlhIRi+sIfeXxtYGIaeUMsnohSCkCViSQ+gezAtOwiW/mvzpkKz3ZnrPxCz1V4dZd6YC8+JSI2YNm+VWXE2ulYyiGPk/nslB8d6ayMkAAAAASUVORK5CYII=", i.SPINE_LOGO_DATA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKUAAABsCAYAAAALzHKmAAAACXBIWXMAAAsTAAALEwEAmpwYAAALB2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDIgNzkuMTYwOTI0LCAyMDE3LzA3LzEzLTAxOjA2OjM5ICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxNS41IChXaW5kb3dzKSIgeG1wOkNyZWF0ZURhdGU9IjIwMTYtMDktMDhUMTQ6MjU6MTIrMDI6MDAiIHhtcDpNZXRhZGF0YURhdGU9IjIwMTgtMTEtMTVUMTY6NDA6NTkrMDE6MDAiIHhtcDpNb2RpZnlEYXRlPSIyMDE4LTExLTE1VDE2OjQwOjU5KzAxOjAwIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDowMTdhZGQ3Ni04OTZlLThlNGUtYmM5MS00ZjEyNjI1YjA3MjgiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDplMTViNGE2ZS1hMDg3LWEzNDktODdhOS1mNDYzYjE2MzQ0Y2MiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiIHBob3Rvc2hvcDpDb2xvck1vZGU9IjMiIHRpZmY6T3JpZW50YXRpb249IjEiIHRpZmY6WFJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpZUmVzb2x1dGlvbj0iNzIwMDAwLzEwMDAwIiB0aWZmOlJlc29sdXRpb25Vbml0PSIyIiBleGlmOkNvbG9yU3BhY2U9IjY1NTM1IiBleGlmOlBpeGVsWERpbWVuc2lvbj0iMjk3IiBleGlmOlBpeGVsWURpbWVuc2lvbj0iMjQyIj4gPHhtcE1NOkhpc3Rvcnk+IDxyZGY6U2VxPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY3JlYXRlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiIHN0RXZ0OndoZW49IjIwMTYtMDktMDhUMTQ6MjU6MTIrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE1LjUgKFdpbmRvd3MpIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDpiNThlMTlkNi0xYTRjLTQyNDEtODU0ZC01MDVlZjYxMjRhODQiIHN0RXZ0OndoZW49IjIwMTgtMTEtMTVUMTY6NDA6MjMrMDE6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjJlNjJiMWM2LWIxYzQtNDk0MC04MDMxLWU4ZDkyNTBmODJjNSIgc3RFdnQ6d2hlbj0iMjAxOC0xMS0xNVQxNjo0MDo1OSswMTowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6MDE3YWRkNzYtODk2ZS04ZTRlLWJjOTEtNGYxMjYyNWIwNzI4IiBzdEV2dDp3aGVuPSIyMDE4LTExLTE1VDE2OjQwOjU5KzAxOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDwvcmRmOlNlcT4gPC94bXBNTTpIaXN0b3J5PiA8eG1wTU06RGVyaXZlZEZyb20gc3RSZWY6aW5zdGFuY2VJRD0ieG1wLmlpZDoyZTYyYjFjNi1iMWM0LTQ5NDAtODAzMS1lOGQ5MjUwZjgyYzUiIHN0UmVmOmRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDo2OWRmZjljYy01YzFiLWE5NDctOTc3OS03ODgxZjM0ODk3MDMiIHN0UmVmOm9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2UiLz4gPHBob3Rvc2hvcDpEb2N1bWVudEFuY2VzdG9ycz4gPHJkZjpCYWc+IDxyZGY6bGk+eG1wLmRpZDowODMzNWIyYy04NzYyLWQzNGMtOTBhOS02ODJjYjJmYTQ2M2U8L3JkZjpsaT4gPC9yZGY6QmFnPiA8L3Bob3Rvc2hvcDpEb2N1bWVudEFuY2VzdG9ycz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz5ayrctAAATYUlEQVR42u2dfVQV553Hv88AXq5uAAlJ0CBem912jQh60kZ8y0tdC5soJnoaXzC4Tdz4cjya1GN206Zqsu3Jpm6yeM5uTG3iaYGoJNFdEY3GaFGD0p4mqS9AXpoV0OZFUOHS3usFuc/+Idde8M7M8zr3gsw5HOCZZ2aemecz39/LPPMMMLAMLDG2kIFzjqmFDiDZP6AkN3gf0gEob8x2kj4MCx2AMnbb1BcVld6IwJJ+0oYb2YTT/gYq6WPHJP3gmtA+Biztr1CSKLevLytprCkh7ctQkj4KsK590hiGlsbSOcVCR5I+BC7pA6BEAzQaq1DqhFFH3Vg16TSG4KHRgNPpyFd1XdIHAyrdCkhjADgaTSiJw/VIP1BSp6GhUQSOOgmlkzASxSqq2zpQB+ClGiGlUb65tAUZOmDUAa5u5XRSgajibVRCR3VCSRyoQwSBE/EvYy3YkYGESuwrpuAkDgPJCg4RhFVUNUkMw6hK6agDcFInoSQxAqNqWHVdD6fUhQqUsfiaVCN41IlOUBEx88JIJCCU8T+tttOR6pEFUgRQXoCVrydRAJJw/G+2jig6llN+p0wnsZpYXsAoxzGognYzryeagBRRR8L5t4iCRsvflDHnIopINcCpGkzlUOoCkqWcKABdlznXZa5lTK7Z/6zlvMeXXqdTCVWoI696ygZN0YZSp/KxQCijmiJgUp3gyQBpVy4Kq4gPqhpWlQrCCxgPeLz70wqmyqcksgELS5kKQEWCIBn1FEn7qFBKKgmnajCloZQtlwWSZR0PoCJBkJMDMnT4iSxlsQCmFJQidVUASQS3ZSlXadqhWDVkTCoLiDKw8t40XOU6oFQBJMtvkSBJ1ITLqKaOgIbVF+y9jd3/omAqVUtViigTTfMAyKqqKnxOlWZcFEzVZjrSb11gaodSRiVVAikCo4hKyjzpkh3No8tf1AUmrxnXCmW0gSSCcIqki4hipbTqGNU+IwuMqsAUfSLVoywezi46gGSFU8Sk86bBKOd1oJzrwuuEQLIbBU8sfiPC37DYhuW8pEfex3NcQBUqyVrO+7edeZdNIfFCSi22oZwdSkzUk1jAaQcrGMA0O34kUJXAaAYl0aSMkRQMjODxAArGct6onPf68CgLbGCkNv4r4axrp4wwUUc7CAnDdkzXJ14SNFHVEQFNRjHtbg7ZoMfuOlHGDiG9/DPCCDgLjDBROFgon50ZV6mQ1/YVzwmgSniJhFryAMpybB4TLjJLRqTOZPUbZYIrwmiqZYC02lboXOIV0C3qm5nVZQGSSCiuaETOe5PygEg4AbXyM1lhJIxqqiWYUQklUaiShMGc2gFpBbDdcXl9StHXka38KVZ/i8V35DXzZibcClIWtRS90ZQpJa/ysZhtHiBV+pk8imm2TjTFwxsQWIHL42PaRd4iroW0ksZLKAFv5MoKbyQQVZl1mShc5LxYOo4Fxt4KyZPysXMhrOrwqKWyHGa8wiCHVSXtzDaxgYSA36xDEk4V5lvGpxRVIZb8pZ0Z571x7My6Up9S17SBhMGvjASfocCUi0TkvOaZMJh11vSPGVSEcT0s1JYyKKnu1BABQOMloeJ9ssMCg53phoKUkVDQs2MMcvNSsZICwfYufPZVB+o/86HxbAAXP/ah9Z2LuPSnAK5wqB1PLlIkmGEBkzVbwKuWolkE6ddXeYeb2akfEfwRTRnZRf89/r84Bf81NB73WtDQ+VUHKocfw1ob35J3QAXrYApq8X94edBmvVUZS9si/Qbr/wacWXgeN/LCCAHAQ+sNhvqhOiQOcNucZMKwQXh42XCkM95AELjZRFNjRCAPSxSmAbXlKXlNOlF0wj2WoqKi5Hnz5mdTGiQA8OCDDx4T6aiNGzeOufnmm5MBoKysrHbfvn3tVhf40hX8MSked1u1LUhx+e1mXGBIz1znC77xxtaJhmFQwzDo3LmPHBdJ6ezZs2cqIVf3UVt7unH16tWNsB4gwpItsPKdlSfTZd4EZH1MKKJkEX8WLfqnlPXr1/8oNTV1QQ8QgsG2pqamX+TkZG+OtP/y8jcn5efnb+nq6vKmpg7NfeONrZOmT5++3uVyZYTvp76+vjg3d8IWs2vy2DDcsunvUDrIQLrZBT3fgXduO4ZnrEx1aWlpbkHBrM0AkJyclFVZWZl3990TngpvT1dXl7e29vRLU6dOLTcxmT3+P3Hi5NLMzMwlhmEkh7fH7/cfraqqemHevLknTMy10yZci/mO2rR5GzZs2JaamrogGAy2Xbx4cWtTU9OLXq93r2EYyR6P52kLdQQAxMXFJR05cvSRGTNmvOZyuTJ8Pl+d1+utCa0fPXr0kydOnHzSzFRu+RLNM09j7qc+vHY5iIbe7Wu7gt8t+wwbGG9YAEBV1eHvT516z0uh9vj9/tpQW7Ozc54rL39zkt1Dh6+/Pl/h8XieNgwjORAInGpqanqxvb19TzAYbHO73VPz8vK2vfXW29kKUnuOLIZitYWFryjlq1RXV890uVxjAWD37oqFo0Z5fjR2bNYvRozIWLFx48b7zpw5s8EmqgYA5OTkrA8EAud2767452HD0ueOGJHxxLp16x7w+Xx1AODxeB5buXLlCDOf9d2L8H7rd3jFfQSzv/MBpjx7BrP/4yzmP1qP76W8j6U7m3HJzpoEg8Fr5ePHj1/n8/nqtmx5fe6wYemPpKffNreysnJxaP2999672sqi/eEPJ5YkJiZmAcDhw1WP3nrrLQVjx2Ztysi4ffmqVSunBAKBU4ZhJE+bNu1VDj81qosRZfVjyU0CABk6dGgmAHR2djYVFRWdCl+3du1Pzo0bl7PZDPxwCHw+X11R0aOPLFy4sCa0vrj4P8+9++7+jaE6P/jBY3NYgrTft8P3s0Y0rPkcn5R9jRaGtNR159zdnieeeuqpulBZYeGCmsbGxtcBwO12jzFT3Iceejh55MiRTwBAQ0PDzwsKCqrDj1NSUuL98MMPX+hW3pHvvXdwqoK+1jELs3KlVGHmbZPVgUBHGwAkJCRklpSUjBW9MB988PvXwwKaa3UWLVpUEwgEzgFAamrqnWYppZ+Owt8eHoeCfdmY/vYYTH43B9/76Nt4tP5uLHlrDCbyntd77x0oPnDggLd3nbNnz9aG/i4vf3NipG1XrFgxKeRD7tq1a2+k4+Tn570fDAbbAOD222/P5uwTJ9/41BJ9izaOKXVQXFxcWVxc/IxhGMmzZj20+5NPPn21vLx8+9q1Pzlrd/xwpWxtbfWawev3+//kcrkyUlJSJpi1618z8cs4guRIx/mmG34Aky2i0+si1bC29VgX1s4e7Q+vl5aWNiJUmJ2dnVlRUTGiWxUpAISi8M7OzqaQ66O4r7UM4HDyxTEpn+XXv/5V2/Tp/1CYn/+PryQkJGSmp6cvXbVq1dLFixdX19TUbJ49++Fjsvm1L774oqYbSMtcpOk6YrqOuwND6S7W/dx///0l6CdLfBQVkntZuHDhqfnz58/84Q9XP5iZmbkgMTExa8iQIZOnTZs2+fPP/2/7HXd8Y63uNrR04vitgzAt0rqvOnAADgyCjbScOXNmAyGEAoBhGNd+E4Jrqrl//77KGwlK6hSY27Zta922bdtWANsrKiomT5iQ+y+JiYlZaWlp83bs2LlvzpzZx0X3PXz48Nyr/utV3zLS8vgn+Onr3wK9ZRDuI93X7wpFW9Nl7J51GpsQpY+4jxuX8yqsHy9SxMAH5p1KCfGAq3R/BQUF1cuXLy8KOfKjRo3KipDQ7bGkpKQkmbXrpptuGg0AXq+33uyglRfQdtsxPJ15HJOL6pE/4xS+m3AY373jt3j59F/gtzn369oUUrXedQn5a3lYnR7n5fP5rvmdW7ZsyXKYHW1fVjMcbqjyLyjs2PF2W0dHx1nWHdx117cfz8vLS+q9r4MHD82Ji4tLAoDm5uY6WM/6gHMBdJZ+jfN7LqAVzn0cqceyb9871X/NZ9433+6GjCXwoqWUvJ1hCUFjY9O/19XVLSssLOwR+R469JsHQsnjy5cvtyHSY6swNRo8ePCdpaVl5WVlZbmhstLS0gnjx49fBVx9vPfssz/eEaFN17VrrQee34zDA59OwIrWKdjsvwf/uysL90TYhjKCyzPvOH3++efPtrS0bO+OxOedOHFyaaR9VldXz2hsbHpRQf9R8E05I8RFvNM+oY1Pavpik8vlykxJSSl85ZVNz7z00svvB4NBEhcXlxwG5OlJkyZuh/mLUSGTVzd48OA7Z84s+OX5883nuvd97Znz0aNH/u3gwYPeCBexRwDzq7/HXYvS8VrvE5mSjO8DOGzRCT0nc+oOTnp3bASzHrFD16xZs2HTpk1ZiYmJWR6P5+lLl1qXBAKBU6H1brd7Snh1sD2rjqqJNxw6sOzkobSqquoFv99/NHShhwwZMjkEZEtLy/Zly5YtMrubwzv40KFDL3/00UfPdXV1eV0uV0YIyEAgcK6iYtcTs2bN2m+iCD3KvuyAN1LDr1D8xSSwuFYW3p7m5mavHRQXLlxoM1FdunPnjtbly5cXNTQ0/DwYDLYZhpHsdrunhH6Aq4MyPv744yWM6kwZ1VFr7tDub7P/HR8lBIAUFRWlRBi2Fn6DXXec0CghAKisrFxcWLjgOABSVlY2MQRG92M+rhfHGnKxZmQiFgAgXRTeLzuwf+Vn+O//aUErg2ljnemMdZQOBUBLSkrGpqXdkhQCPz8/7wjYBveKjBLinenN1nIAoCpHnvNOEGD2zo0RATKrdbZvPJaXvzk5BOXevXsfnz9/Xg3jednlYsnEJAz5hhvuPRdwsfUKuhhUHzYdZjWvJAuwlBE8ltHoVnDa3UDCUKp8omM3QwPrdlb7sVuHSD5luLns/ttquhIzGCP6eMe9aD/uRTtnMAfoeSXCDkie9rGabuX+qFOPGSMFHdREgVjA6w0N7xt2PLNWUCur8ZwHnu8kYWTbFfiS4zHY3wX/nFr8llEZRGG0U1Fq4xebKR+PD6kN1mg80bEC1Awyq1dCbUG0UEpWv9sUrCcz8OOkePR4Xp79N7jr5J8RsIFSdo5yW//SQkV5VZIKmmKhaDxeEkKr90/AYM5Z1NIOFtuX4ktLS08TQhZRSklpaWkt+N+tNl28XfhjOJS+LtSf/DMuC4Aoo5i8QFKbDIFTSfbIT7M4Ah2WYEck+FH9Zh/AN+EVU6RtBuo3B2PQ1tGYlZYAT3sXvljXgMqdzWiTMN0qfEuegEVHlC38eq1IR7BOJgAOIKEATqt9mKWw7CJuFZPx83x+xA5Klq8+iAIJsL8kZrdOGso4zo5gnQhV9qsOVuMheYbYs3yvmmc9lagn+iUGarMPVsW0y5FSAUXXYuLjBXZMBLdhmU02UtBjFQzx+ps850EtoLfzpbnVgUN5VOQxWdVR9MtmUiki1Skhq3wiTIBkgRMCKR/CWM6bV+W581kHL7DkMXk+1sQKJK9VcWQEEq/5FjXhIsGF7Ddt7MDhufAqTBYFlHzuWORLYpRBSXnNtowvKaWULDN42W3D+hkNMOQhAfNEN8/stay5U5nv3/AGPLI5TFa/kgrUlb05uW7gOEF1UqWWdhOk8kS9Ks0uT3BDGbbn8Sl54VTla1qZZ542Sy9xnGkgcAAkOoMukQBT1L+TMfci7gGvOecxsSzmXTaYYTk/nuvODSVLmchH5cH5t+hMuyyjuFmdedFXGyij/waoiXhlHlOyHgsMbY5q9G3le/LOu83ywSHRNBXLY1GRtA9vwMPaqU59wVZFG6DoWkkppajS8XyHW8V3t4lEekP09VS7kTp2Ebmsvyli0kWyBSqsyHVlcYIAyviWsmASThhVBjY84wtZ9suaK5RJy4iaaNa8pVKVNINSRi11gSkSheu4o82UkAVmnhymKIgi0TnA/8hRNPKmqqHkVUsnwBR91Meqjiocd5ZASgQKFT4nT1DDA6TUdSOaymXAFEkniZp7FSOBdAU9LOkVqgBQp4BkLieKgLUqkzXvVuDx7EMEQl35URHoIAmODMAqFJIZyjjNKqriE8a8yXynAxsIdgRrp/KabxkYow6kjFKIqqjKZDnhvAFELYNO8w3Jjuc15yLmmjWoUQZlnIT5UgGmjGqyjLtUrXy6oGRRTl2QivqwrJaJG2KZ5DQvsKwmmccHZVVD2fSSLmXk6XxRSHgVU5U6iqqnFJSyYKqAU+QGiJVAh2oClUdhqeLjSgOpSjFkTbwOVRXNGEDB9aCSwFIFHa3DFZBRfi1Q6gBTFk4Rs63zGijrFIg/ylRt7lW3m6kOUagQqiJ5orFONKJtHR0ok/vUAaPKOrbRt2owZZVTJmhRDaKOYW26I1st06yoBFKmk4jD61UCShSfq1OdpTLgUDW6R8t87rqcfZ1BlMr6uq6Vjhf2owGvozDKmG9dyiQCeTSAiwXVdNIP1A2uls7QkYhW/fgzVgIeXVOe6ISFOnSOjjn+uuHsK5F2NM1hLG/jSGfpjoSdjLSJg7Cp7FjaR7ZzXEGcinBJDF8DnZ1Ho7wPrYNadHdINGCLdVMdrU6nMdimqHYgiaF2kn4IXJ8FMJY6iPRxsPqTksbc55ZJP2vHgOnuYwD2tU4k/eycaT891g0F5YDZ7qfQ3SidTAZgG4By4FwHgBtYBpYbZ/l/2EJnC9N0gaQAAAAASUVORK5CYII=", i;
    })();
    e.LoadingScreen = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    e.M00 = 0, e.M01 = 4, e.M02 = 8, e.M03 = 12, e.M10 = 1, e.M11 = 5, e.M12 = 9, e.M13 = 13, e.M20 = 2, e.M21 = 6, e.M22 = 10, e.M23 = 14, e.M30 = 3, e.M31 = 7, e.M32 = 11, e.M33 = 15;
    var d = (function() {
      function i() {
        this.temp = new Float32Array(16), this.values = new Float32Array(16);
        var t = this.values;
        t[e.M00] = 1, t[e.M11] = 1, t[e.M22] = 1, t[e.M33] = 1;
      }
      return i.prototype.set = function(t) {
        return this.values.set(t), this;
      }, i.prototype.transpose = function() {
        var t = this.temp, n = this.values;
        return t[e.M00] = n[e.M00], t[e.M01] = n[e.M10], t[e.M02] = n[e.M20], t[e.M03] = n[e.M30], t[e.M10] = n[e.M01], t[e.M11] = n[e.M11], t[e.M12] = n[e.M21], t[e.M13] = n[e.M31], t[e.M20] = n[e.M02], t[e.M21] = n[e.M12], t[e.M22] = n[e.M22], t[e.M23] = n[e.M32], t[e.M30] = n[e.M03], t[e.M31] = n[e.M13], t[e.M32] = n[e.M23], t[e.M33] = n[e.M33], this.set(t);
      }, i.prototype.identity = function() {
        var t = this.values;
        return t[e.M00] = 1, t[e.M01] = 0, t[e.M02] = 0, t[e.M03] = 0, t[e.M10] = 0, t[e.M11] = 1, t[e.M12] = 0, t[e.M13] = 0, t[e.M20] = 0, t[e.M21] = 0, t[e.M22] = 1, t[e.M23] = 0, t[e.M30] = 0, t[e.M31] = 0, t[e.M32] = 0, t[e.M33] = 1, this;
      }, i.prototype.invert = function() {
        var t = this.values, n = this.temp, r = t[e.M30] * t[e.M21] * t[e.M12] * t[e.M03] - t[e.M20] * t[e.M31] * t[e.M12] * t[e.M03] - t[e.M30] * t[e.M11] * t[e.M22] * t[e.M03] + t[e.M10] * t[e.M31] * t[e.M22] * t[e.M03] + t[e.M20] * t[e.M11] * t[e.M32] * t[e.M03] - t[e.M10] * t[e.M21] * t[e.M32] * t[e.M03] - t[e.M30] * t[e.M21] * t[e.M02] * t[e.M13] + t[e.M20] * t[e.M31] * t[e.M02] * t[e.M13] + t[e.M30] * t[e.M01] * t[e.M22] * t[e.M13] - t[e.M00] * t[e.M31] * t[e.M22] * t[e.M13] - t[e.M20] * t[e.M01] * t[e.M32] * t[e.M13] + t[e.M00] * t[e.M21] * t[e.M32] * t[e.M13] + t[e.M30] * t[e.M11] * t[e.M02] * t[e.M23] - t[e.M10] * t[e.M31] * t[e.M02] * t[e.M23] - t[e.M30] * t[e.M01] * t[e.M12] * t[e.M23] + t[e.M00] * t[e.M31] * t[e.M12] * t[e.M23] + t[e.M10] * t[e.M01] * t[e.M32] * t[e.M23] - t[e.M00] * t[e.M11] * t[e.M32] * t[e.M23] - t[e.M20] * t[e.M11] * t[e.M02] * t[e.M33] + t[e.M10] * t[e.M21] * t[e.M02] * t[e.M33] + t[e.M20] * t[e.M01] * t[e.M12] * t[e.M33] - t[e.M00] * t[e.M21] * t[e.M12] * t[e.M33] - t[e.M10] * t[e.M01] * t[e.M22] * t[e.M33] + t[e.M00] * t[e.M11] * t[e.M22] * t[e.M33];
        if (r == 0)
          throw new Error("non-invertible matrix");
        var a = 1 / r;
        return n[e.M00] = t[e.M12] * t[e.M23] * t[e.M31] - t[e.M13] * t[e.M22] * t[e.M31] + t[e.M13] * t[e.M21] * t[e.M32] - t[e.M11] * t[e.M23] * t[e.M32] - t[e.M12] * t[e.M21] * t[e.M33] + t[e.M11] * t[e.M22] * t[e.M33], n[e.M01] = t[e.M03] * t[e.M22] * t[e.M31] - t[e.M02] * t[e.M23] * t[e.M31] - t[e.M03] * t[e.M21] * t[e.M32] + t[e.M01] * t[e.M23] * t[e.M32] + t[e.M02] * t[e.M21] * t[e.M33] - t[e.M01] * t[e.M22] * t[e.M33], n[e.M02] = t[e.M02] * t[e.M13] * t[e.M31] - t[e.M03] * t[e.M12] * t[e.M31] + t[e.M03] * t[e.M11] * t[e.M32] - t[e.M01] * t[e.M13] * t[e.M32] - t[e.M02] * t[e.M11] * t[e.M33] + t[e.M01] * t[e.M12] * t[e.M33], n[e.M03] = t[e.M03] * t[e.M12] * t[e.M21] - t[e.M02] * t[e.M13] * t[e.M21] - t[e.M03] * t[e.M11] * t[e.M22] + t[e.M01] * t[e.M13] * t[e.M22] + t[e.M02] * t[e.M11] * t[e.M23] - t[e.M01] * t[e.M12] * t[e.M23], n[e.M10] = t[e.M13] * t[e.M22] * t[e.M30] - t[e.M12] * t[e.M23] * t[e.M30] - t[e.M13] * t[e.M20] * t[e.M32] + t[e.M10] * t[e.M23] * t[e.M32] + t[e.M12] * t[e.M20] * t[e.M33] - t[e.M10] * t[e.M22] * t[e.M33], n[e.M11] = t[e.M02] * t[e.M23] * t[e.M30] - t[e.M03] * t[e.M22] * t[e.M30] + t[e.M03] * t[e.M20] * t[e.M32] - t[e.M00] * t[e.M23] * t[e.M32] - t[e.M02] * t[e.M20] * t[e.M33] + t[e.M00] * t[e.M22] * t[e.M33], n[e.M12] = t[e.M03] * t[e.M12] * t[e.M30] - t[e.M02] * t[e.M13] * t[e.M30] - t[e.M03] * t[e.M10] * t[e.M32] + t[e.M00] * t[e.M13] * t[e.M32] + t[e.M02] * t[e.M10] * t[e.M33] - t[e.M00] * t[e.M12] * t[e.M33], n[e.M13] = t[e.M02] * t[e.M13] * t[e.M20] - t[e.M03] * t[e.M12] * t[e.M20] + t[e.M03] * t[e.M10] * t[e.M22] - t[e.M00] * t[e.M13] * t[e.M22] - t[e.M02] * t[e.M10] * t[e.M23] + t[e.M00] * t[e.M12] * t[e.M23], n[e.M20] = t[e.M11] * t[e.M23] * t[e.M30] - t[e.M13] * t[e.M21] * t[e.M30] + t[e.M13] * t[e.M20] * t[e.M31] - t[e.M10] * t[e.M23] * t[e.M31] - t[e.M11] * t[e.M20] * t[e.M33] + t[e.M10] * t[e.M21] * t[e.M33], n[e.M21] = t[e.M03] * t[e.M21] * t[e.M30] - t[e.M01] * t[e.M23] * t[e.M30] - t[e.M03] * t[e.M20] * t[e.M31] + t[e.M00] * t[e.M23] * t[e.M31] + t[e.M01] * t[e.M20] * t[e.M33] - t[e.M00] * t[e.M21] * t[e.M33], n[e.M22] = t[e.M01] * t[e.M13] * t[e.M30] - t[e.M03] * t[e.M11] * t[e.M30] + t[e.M03] * t[e.M10] * t[e.M31] - t[e.M00] * t[e.M13] * t[e.M31] - t[e.M01] * t[e.M10] * t[e.M33] + t[e.M00] * t[e.M11] * t[e.M33], n[e.M23] = t[e.M03] * t[e.M11] * t[e.M20] - t[e.M01] * t[e.M13] * t[e.M20] - t[e.M03] * t[e.M10] * t[e.M21] + t[e.M00] * t[e.M13] * t[e.M21] + t[e.M01] * t[e.M10] * t[e.M23] - t[e.M00] * t[e.M11] * t[e.M23], n[e.M30] = t[e.M12] * t[e.M21] * t[e.M30] - t[e.M11] * t[e.M22] * t[e.M30] - t[e.M12] * t[e.M20] * t[e.M31] + t[e.M10] * t[e.M22] * t[e.M31] + t[e.M11] * t[e.M20] * t[e.M32] - t[e.M10] * t[e.M21] * t[e.M32], n[e.M31] = t[e.M01] * t[e.M22] * t[e.M30] - t[e.M02] * t[e.M21] * t[e.M30] + t[e.M02] * t[e.M20] * t[e.M31] - t[e.M00] * t[e.M22] * t[e.M31] - t[e.M01] * t[e.M20] * t[e.M32] + t[e.M00] * t[e.M21] * t[e.M32], n[e.M32] = t[e.M02] * t[e.M11] * t[e.M30] - t[e.M01] * t[e.M12] * t[e.M30] - t[e.M02] * t[e.M10] * t[e.M31] + t[e.M00] * t[e.M12] * t[e.M31] + t[e.M01] * t[e.M10] * t[e.M32] - t[e.M00] * t[e.M11] * t[e.M32], n[e.M33] = t[e.M01] * t[e.M12] * t[e.M20] - t[e.M02] * t[e.M11] * t[e.M20] + t[e.M02] * t[e.M10] * t[e.M21] - t[e.M00] * t[e.M12] * t[e.M21] - t[e.M01] * t[e.M10] * t[e.M22] + t[e.M00] * t[e.M11] * t[e.M22], t[e.M00] = n[e.M00] * a, t[e.M01] = n[e.M01] * a, t[e.M02] = n[e.M02] * a, t[e.M03] = n[e.M03] * a, t[e.M10] = n[e.M10] * a, t[e.M11] = n[e.M11] * a, t[e.M12] = n[e.M12] * a, t[e.M13] = n[e.M13] * a, t[e.M20] = n[e.M20] * a, t[e.M21] = n[e.M21] * a, t[e.M22] = n[e.M22] * a, t[e.M23] = n[e.M23] * a, t[e.M30] = n[e.M30] * a, t[e.M31] = n[e.M31] * a, t[e.M32] = n[e.M32] * a, t[e.M33] = n[e.M33] * a, this;
      }, i.prototype.determinant = function() {
        var t = this.values;
        return t[e.M30] * t[e.M21] * t[e.M12] * t[e.M03] - t[e.M20] * t[e.M31] * t[e.M12] * t[e.M03] - t[e.M30] * t[e.M11] * t[e.M22] * t[e.M03] + t[e.M10] * t[e.M31] * t[e.M22] * t[e.M03] + t[e.M20] * t[e.M11] * t[e.M32] * t[e.M03] - t[e.M10] * t[e.M21] * t[e.M32] * t[e.M03] - t[e.M30] * t[e.M21] * t[e.M02] * t[e.M13] + t[e.M20] * t[e.M31] * t[e.M02] * t[e.M13] + t[e.M30] * t[e.M01] * t[e.M22] * t[e.M13] - t[e.M00] * t[e.M31] * t[e.M22] * t[e.M13] - t[e.M20] * t[e.M01] * t[e.M32] * t[e.M13] + t[e.M00] * t[e.M21] * t[e.M32] * t[e.M13] + t[e.M30] * t[e.M11] * t[e.M02] * t[e.M23] - t[e.M10] * t[e.M31] * t[e.M02] * t[e.M23] - t[e.M30] * t[e.M01] * t[e.M12] * t[e.M23] + t[e.M00] * t[e.M31] * t[e.M12] * t[e.M23] + t[e.M10] * t[e.M01] * t[e.M32] * t[e.M23] - t[e.M00] * t[e.M11] * t[e.M32] * t[e.M23] - t[e.M20] * t[e.M11] * t[e.M02] * t[e.M33] + t[e.M10] * t[e.M21] * t[e.M02] * t[e.M33] + t[e.M20] * t[e.M01] * t[e.M12] * t[e.M33] - t[e.M00] * t[e.M21] * t[e.M12] * t[e.M33] - t[e.M10] * t[e.M01] * t[e.M22] * t[e.M33] + t[e.M00] * t[e.M11] * t[e.M22] * t[e.M33];
      }, i.prototype.translate = function(t, n, r) {
        var a = this.values;
        return a[e.M03] += t, a[e.M13] += n, a[e.M23] += r, this;
      }, i.prototype.copy = function() {
        return new i().set(this.values);
      }, i.prototype.projection = function(t, n, r, a) {
        this.identity();
        var f = 1 / Math.tan(r * (Math.PI / 180) / 2), l = (n + t) / (t - n), p = 2 * n * t / (t - n), u = this.values;
        return u[e.M00] = f / a, u[e.M10] = 0, u[e.M20] = 0, u[e.M30] = 0, u[e.M01] = 0, u[e.M11] = f, u[e.M21] = 0, u[e.M31] = 0, u[e.M02] = 0, u[e.M12] = 0, u[e.M22] = l, u[e.M32] = -1, u[e.M03] = 0, u[e.M13] = 0, u[e.M23] = p, u[e.M33] = 0, this;
      }, i.prototype.ortho2d = function(t, n, r, a) {
        return this.ortho(t, t + r, n, n + a, 0, 1);
      }, i.prototype.ortho = function(t, n, r, a, f, l) {
        this.identity();
        var p = 2 / (n - t), u = 2 / (a - r), o = -2 / (l - f), h = -(n + t) / (n - t), v = -(a + r) / (a - r), c = -(l + f) / (l - f), y = this.values;
        return y[e.M00] = p, y[e.M10] = 0, y[e.M20] = 0, y[e.M30] = 0, y[e.M01] = 0, y[e.M11] = u, y[e.M21] = 0, y[e.M31] = 0, y[e.M02] = 0, y[e.M12] = 0, y[e.M22] = o, y[e.M32] = 0, y[e.M03] = h, y[e.M13] = v, y[e.M23] = c, y[e.M33] = 1, this;
      }, i.prototype.multiply = function(t) {
        var n = this.temp, r = this.values, a = t.values;
        return n[e.M00] = r[e.M00] * a[e.M00] + r[e.M01] * a[e.M10] + r[e.M02] * a[e.M20] + r[e.M03] * a[e.M30], n[e.M01] = r[e.M00] * a[e.M01] + r[e.M01] * a[e.M11] + r[e.M02] * a[e.M21] + r[e.M03] * a[e.M31], n[e.M02] = r[e.M00] * a[e.M02] + r[e.M01] * a[e.M12] + r[e.M02] * a[e.M22] + r[e.M03] * a[e.M32], n[e.M03] = r[e.M00] * a[e.M03] + r[e.M01] * a[e.M13] + r[e.M02] * a[e.M23] + r[e.M03] * a[e.M33], n[e.M10] = r[e.M10] * a[e.M00] + r[e.M11] * a[e.M10] + r[e.M12] * a[e.M20] + r[e.M13] * a[e.M30], n[e.M11] = r[e.M10] * a[e.M01] + r[e.M11] * a[e.M11] + r[e.M12] * a[e.M21] + r[e.M13] * a[e.M31], n[e.M12] = r[e.M10] * a[e.M02] + r[e.M11] * a[e.M12] + r[e.M12] * a[e.M22] + r[e.M13] * a[e.M32], n[e.M13] = r[e.M10] * a[e.M03] + r[e.M11] * a[e.M13] + r[e.M12] * a[e.M23] + r[e.M13] * a[e.M33], n[e.M20] = r[e.M20] * a[e.M00] + r[e.M21] * a[e.M10] + r[e.M22] * a[e.M20] + r[e.M23] * a[e.M30], n[e.M21] = r[e.M20] * a[e.M01] + r[e.M21] * a[e.M11] + r[e.M22] * a[e.M21] + r[e.M23] * a[e.M31], n[e.M22] = r[e.M20] * a[e.M02] + r[e.M21] * a[e.M12] + r[e.M22] * a[e.M22] + r[e.M23] * a[e.M32], n[e.M23] = r[e.M20] * a[e.M03] + r[e.M21] * a[e.M13] + r[e.M22] * a[e.M23] + r[e.M23] * a[e.M33], n[e.M30] = r[e.M30] * a[e.M00] + r[e.M31] * a[e.M10] + r[e.M32] * a[e.M20] + r[e.M33] * a[e.M30], n[e.M31] = r[e.M30] * a[e.M01] + r[e.M31] * a[e.M11] + r[e.M32] * a[e.M21] + r[e.M33] * a[e.M31], n[e.M32] = r[e.M30] * a[e.M02] + r[e.M31] * a[e.M12] + r[e.M32] * a[e.M22] + r[e.M33] * a[e.M32], n[e.M33] = r[e.M30] * a[e.M03] + r[e.M31] * a[e.M13] + r[e.M32] * a[e.M23] + r[e.M33] * a[e.M33], this.set(this.temp);
      }, i.prototype.multiplyLeft = function(t) {
        var n = this.temp, r = this.values, a = t.values;
        return n[e.M00] = a[e.M00] * r[e.M00] + a[e.M01] * r[e.M10] + a[e.M02] * r[e.M20] + a[e.M03] * r[e.M30], n[e.M01] = a[e.M00] * r[e.M01] + a[e.M01] * r[e.M11] + a[e.M02] * r[e.M21] + a[e.M03] * r[e.M31], n[e.M02] = a[e.M00] * r[e.M02] + a[e.M01] * r[e.M12] + a[e.M02] * r[e.M22] + a[e.M03] * r[e.M32], n[e.M03] = a[e.M00] * r[e.M03] + a[e.M01] * r[e.M13] + a[e.M02] * r[e.M23] + a[e.M03] * r[e.M33], n[e.M10] = a[e.M10] * r[e.M00] + a[e.M11] * r[e.M10] + a[e.M12] * r[e.M20] + a[e.M13] * r[e.M30], n[e.M11] = a[e.M10] * r[e.M01] + a[e.M11] * r[e.M11] + a[e.M12] * r[e.M21] + a[e.M13] * r[e.M31], n[e.M12] = a[e.M10] * r[e.M02] + a[e.M11] * r[e.M12] + a[e.M12] * r[e.M22] + a[e.M13] * r[e.M32], n[e.M13] = a[e.M10] * r[e.M03] + a[e.M11] * r[e.M13] + a[e.M12] * r[e.M23] + a[e.M13] * r[e.M33], n[e.M20] = a[e.M20] * r[e.M00] + a[e.M21] * r[e.M10] + a[e.M22] * r[e.M20] + a[e.M23] * r[e.M30], n[e.M21] = a[e.M20] * r[e.M01] + a[e.M21] * r[e.M11] + a[e.M22] * r[e.M21] + a[e.M23] * r[e.M31], n[e.M22] = a[e.M20] * r[e.M02] + a[e.M21] * r[e.M12] + a[e.M22] * r[e.M22] + a[e.M23] * r[e.M32], n[e.M23] = a[e.M20] * r[e.M03] + a[e.M21] * r[e.M13] + a[e.M22] * r[e.M23] + a[e.M23] * r[e.M33], n[e.M30] = a[e.M30] * r[e.M00] + a[e.M31] * r[e.M10] + a[e.M32] * r[e.M20] + a[e.M33] * r[e.M30], n[e.M31] = a[e.M30] * r[e.M01] + a[e.M31] * r[e.M11] + a[e.M32] * r[e.M21] + a[e.M33] * r[e.M31], n[e.M32] = a[e.M30] * r[e.M02] + a[e.M31] * r[e.M12] + a[e.M32] * r[e.M22] + a[e.M33] * r[e.M32], n[e.M33] = a[e.M30] * r[e.M03] + a[e.M31] * r[e.M13] + a[e.M32] * r[e.M23] + a[e.M33] * r[e.M33], this.set(this.temp);
      }, i.prototype.lookAt = function(t, n, r) {
        i.initTemps();
        var a = i.xAxis, f = i.yAxis, l = i.zAxis;
        l.setFrom(n).normalize(), a.setFrom(n).normalize(), a.cross(r).normalize(), f.setFrom(a).cross(l).normalize(), this.identity();
        var p = this.values;
        return p[e.M00] = a.x, p[e.M01] = a.y, p[e.M02] = a.z, p[e.M10] = f.x, p[e.M11] = f.y, p[e.M12] = f.z, p[e.M20] = -l.x, p[e.M21] = -l.y, p[e.M22] = -l.z, i.tmpMatrix.identity(), i.tmpMatrix.values[e.M03] = -t.x, i.tmpMatrix.values[e.M13] = -t.y, i.tmpMatrix.values[e.M23] = -t.z, this.multiply(i.tmpMatrix), this;
      }, i.initTemps = function() {
        i.xAxis === null && (i.xAxis = new e.Vector3()), i.yAxis === null && (i.yAxis = new e.Vector3()), i.zAxis === null && (i.zAxis = new e.Vector3());
      }, i.xAxis = null, i.yAxis = null, i.zAxis = null, i.tmpMatrix = new i(), i;
    })();
    e.Matrix4 = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function p(u, o, h, v) {
        this.attributes = o, this.verticesLength = 0, this.dirtyVertices = !1, this.indicesLength = 0, this.dirtyIndices = !1, this.elementsPerVertex = 0, this.context = u instanceof e.ManagedWebGLRenderingContext ? u : new e.ManagedWebGLRenderingContext(u), this.elementsPerVertex = 0;
        for (var c = 0; c < o.length; c++)
          this.elementsPerVertex += o[c].numElements;
        this.vertices = new Float32Array(h * this.elementsPerVertex), this.indices = new Uint16Array(v), this.context.addRestorable(this);
      }
      return p.prototype.getAttributes = function() {
        return this.attributes;
      }, p.prototype.maxVertices = function() {
        return this.vertices.length / this.elementsPerVertex;
      }, p.prototype.numVertices = function() {
        return this.verticesLength / this.elementsPerVertex;
      }, p.prototype.setVerticesLength = function(u) {
        this.dirtyVertices = !0, this.verticesLength = u;
      }, p.prototype.getVertices = function() {
        return this.vertices;
      }, p.prototype.maxIndices = function() {
        return this.indices.length;
      }, p.prototype.numIndices = function() {
        return this.indicesLength;
      }, p.prototype.setIndicesLength = function(u) {
        this.dirtyIndices = !0, this.indicesLength = u;
      }, p.prototype.getIndices = function() {
        return this.indices;
      }, p.prototype.getVertexSizeInFloats = function() {
        for (var u = 0, o = 0; o < this.attributes.length; o++) {
          var h = this.attributes[o];
          u += h.numElements;
        }
        return u;
      }, p.prototype.setVertices = function(u) {
        if (this.dirtyVertices = !0, u.length > this.vertices.length)
          throw Error("Mesh can't store more than " + this.maxVertices() + " vertices");
        this.vertices.set(u, 0), this.verticesLength = u.length;
      }, p.prototype.setIndices = function(u) {
        if (this.dirtyIndices = !0, u.length > this.indices.length)
          throw Error("Mesh can't store more than " + this.maxIndices() + " indices");
        this.indices.set(u, 0), this.indicesLength = u.length;
      }, p.prototype.draw = function(u, o) {
        this.drawWithOffset(u, o, 0, this.indicesLength > 0 ? this.indicesLength : this.verticesLength / this.elementsPerVertex);
      }, p.prototype.drawWithOffset = function(u, o, h, v) {
        var c = this.context.gl;
        (this.dirtyVertices || this.dirtyIndices) && this.update(), this.bind(u), this.indicesLength > 0 ? c.drawElements(o, v, c.UNSIGNED_SHORT, h * 2) : c.drawArrays(o, h, v), this.unbind(u);
      }, p.prototype.bind = function(u) {
        var o = this.context.gl;
        o.bindBuffer(o.ARRAY_BUFFER, this.verticesBuffer);
        for (var h = 0, v = 0; v < this.attributes.length; v++) {
          var c = this.attributes[v], y = u.getAttributeLocation(c.name);
          o.enableVertexAttribArray(y), o.vertexAttribPointer(y, c.numElements, o.FLOAT, !1, this.elementsPerVertex * 4, h * 4), h += c.numElements;
        }
        this.indicesLength > 0 && o.bindBuffer(o.ELEMENT_ARRAY_BUFFER, this.indicesBuffer);
      }, p.prototype.unbind = function(u) {
        for (var o = this.context.gl, h = 0; h < this.attributes.length; h++) {
          var v = this.attributes[h], c = u.getAttributeLocation(v.name);
          o.disableVertexAttribArray(c);
        }
        o.bindBuffer(o.ARRAY_BUFFER, null), this.indicesLength > 0 && o.bindBuffer(o.ELEMENT_ARRAY_BUFFER, null);
      }, p.prototype.update = function() {
        var u = this.context.gl;
        this.dirtyVertices && (this.verticesBuffer || (this.verticesBuffer = u.createBuffer()), u.bindBuffer(u.ARRAY_BUFFER, this.verticesBuffer), u.bufferData(u.ARRAY_BUFFER, this.vertices.subarray(0, this.verticesLength), u.DYNAMIC_DRAW), this.dirtyVertices = !1), this.dirtyIndices && (this.indicesBuffer || (this.indicesBuffer = u.createBuffer()), u.bindBuffer(u.ELEMENT_ARRAY_BUFFER, this.indicesBuffer), u.bufferData(u.ELEMENT_ARRAY_BUFFER, this.indices.subarray(0, this.indicesLength), u.DYNAMIC_DRAW), this.dirtyIndices = !1);
      }, p.prototype.restore = function() {
        this.verticesBuffer = null, this.indicesBuffer = null, this.update();
      }, p.prototype.dispose = function() {
        this.context.removeRestorable(this);
        var u = this.context.gl;
        u.deleteBuffer(this.verticesBuffer), u.deleteBuffer(this.indicesBuffer);
      }, p;
    })();
    e.Mesh = d;
    var i = /* @__PURE__ */ (function() {
      function p(u, o, h) {
        this.name = u, this.type = o, this.numElements = h;
      }
      return p;
    })();
    e.VertexAttribute = i;
    var t = (function(p) {
      $(u, p);
      function u() {
        return p.call(this, e.Shader.POSITION, l.Float, 2) || this;
      }
      return u;
    })(i);
    e.Position2Attribute = t;
    var n = (function(p) {
      $(u, p);
      function u() {
        return p.call(this, e.Shader.POSITION, l.Float, 3) || this;
      }
      return u;
    })(i);
    e.Position3Attribute = n;
    var r = (function(p) {
      $(u, p);
      function u(o) {
        return o === void 0 && (o = 0), p.call(this, e.Shader.TEXCOORDS + (o == 0 ? "" : o), l.Float, 2) || this;
      }
      return u;
    })(i);
    e.TexCoordAttribute = r;
    var a = (function(p) {
      $(u, p);
      function u() {
        return p.call(this, e.Shader.COLOR, l.Float, 4) || this;
      }
      return u;
    })(i);
    e.ColorAttribute = a;
    var f = (function(p) {
      $(u, p);
      function u() {
        return p.call(this, e.Shader.COLOR2, l.Float, 4) || this;
      }
      return u;
    })(i);
    e.Color2Attribute = f;
    var l;
    (function(p) {
      p[p.Float = 0] = "Float";
    })(l = e.VertexAttributeType || (e.VertexAttributeType = {}));
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t, n, r) {
        if (n === void 0 && (n = !0), r === void 0 && (r = 10920), this.isDrawing = !1, this.shader = null, this.lastTexture = null, this.verticesLength = 0, this.indicesLength = 0, r > 10920)
          throw new Error("Can't have more than 10920 triangles per batch: " + r);
        this.context = t instanceof e.ManagedWebGLRenderingContext ? t : new e.ManagedWebGLRenderingContext(t);
        var a = n ? [new e.Position2Attribute(), new e.ColorAttribute(), new e.TexCoordAttribute(), new e.Color2Attribute()] : [new e.Position2Attribute(), new e.ColorAttribute(), new e.TexCoordAttribute()];
        this.mesh = new e.Mesh(t, a, r, r * 3), this.srcBlend = this.context.gl.SRC_ALPHA, this.dstBlend = this.context.gl.ONE_MINUS_SRC_ALPHA;
      }
      return i.prototype.begin = function(t) {
        var n = this.context.gl;
        if (this.isDrawing)
          throw new Error("PolygonBatch is already drawing. Call PolygonBatch.end() before calling PolygonBatch.begin()");
        this.drawCalls = 0, this.shader = t, this.lastTexture = null, this.isDrawing = !0, n.enable(n.BLEND), n.blendFunc(this.srcBlend, this.dstBlend);
      }, i.prototype.setBlendMode = function(t, n) {
        var r = this.context.gl;
        this.srcBlend = t, this.dstBlend = n, this.isDrawing && (this.flush(), r.blendFunc(this.srcBlend, this.dstBlend));
      }, i.prototype.draw = function(t, n, r) {
        t != this.lastTexture ? (this.flush(), this.lastTexture = t) : (this.verticesLength + n.length > this.mesh.getVertices().length || this.indicesLength + r.length > this.mesh.getIndices().length) && this.flush();
        var a = this.mesh.numVertices();
        this.mesh.getVertices().set(n, this.verticesLength), this.verticesLength += n.length, this.mesh.setVerticesLength(this.verticesLength);
        for (var f = this.mesh.getIndices(), l = this.indicesLength, p = 0; p < r.length; l++, p++)
          f[l] = r[p] + a;
        this.indicesLength += r.length, this.mesh.setIndicesLength(this.indicesLength);
      }, i.prototype.flush = function() {
        var t = this.context.gl;
        this.verticesLength != 0 && (this.lastTexture.bind(), this.mesh.draw(this.shader, t.TRIANGLES), this.verticesLength = 0, this.indicesLength = 0, this.mesh.setVerticesLength(0), this.mesh.setIndicesLength(0), this.drawCalls++);
      }, i.prototype.end = function() {
        var t = this.context.gl;
        if (!this.isDrawing)
          throw new Error("PolygonBatch is not drawing. Call PolygonBatch.begin() before calling PolygonBatch.end()");
        (this.verticesLength > 0 || this.indicesLength > 0) && this.flush(), this.shader = null, this.lastTexture = null, this.isDrawing = !1, t.disable(t.BLEND);
      }, i.prototype.getDrawCalls = function() {
        return this.drawCalls;
      }, i.prototype.dispose = function() {
        this.mesh.dispose();
      }, i;
    })();
    e.PolygonBatcher = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function t(n, r, a) {
        a === void 0 && (a = !0), this.twoColorTint = !1, this.activeRenderer = null, this.QUAD = [
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0,
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0,
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0,
          0,
          0,
          1,
          1,
          1,
          1,
          0,
          0
        ], this.QUAD_TRIANGLES = [0, 1, 2, 2, 3, 0], this.WHITE = new s.Color(1, 1, 1, 1), this.canvas = n, this.context = r instanceof e.ManagedWebGLRenderingContext ? r : new e.ManagedWebGLRenderingContext(r), this.twoColorTint = a, this.camera = new e.OrthoCamera(n.width, n.height), this.batcherShader = a ? e.Shader.newTwoColoredTextured(this.context) : e.Shader.newColoredTextured(this.context), this.batcher = new e.PolygonBatcher(this.context, a), this.shapesShader = e.Shader.newColored(this.context), this.shapes = new e.ShapeRenderer(this.context), this.skeletonRenderer = new e.SkeletonRenderer(this.context, a), this.skeletonDebugRenderer = new e.SkeletonDebugRenderer(this.context);
      }
      return t.prototype.begin = function() {
        this.camera.update(), this.enableRenderer(this.batcher);
      }, t.prototype.drawSkeleton = function(n, r, a, f) {
        r === void 0 && (r = !1), a === void 0 && (a = -1), f === void 0 && (f = -1), this.enableRenderer(this.batcher), this.skeletonRenderer.premultipliedAlpha = r, this.skeletonRenderer.draw(this.batcher, n, a, f);
      }, t.prototype.drawSkeletonDebug = function(n, r, a) {
        r === void 0 && (r = !1), a === void 0 && (a = null), this.enableRenderer(this.shapes), this.skeletonDebugRenderer.premultipliedAlpha = r, this.skeletonDebugRenderer.draw(this.shapes, n, a);
      }, t.prototype.drawTexture = function(n, r, a, f, l, p) {
        p === void 0 && (p = null), this.enableRenderer(this.batcher), p === null && (p = this.WHITE);
        var u = this.QUAD, o = 0;
        u[o++] = r, u[o++] = a, u[o++] = p.r, u[o++] = p.g, u[o++] = p.b, u[o++] = p.a, u[o++] = 0, u[o++] = 1, this.twoColorTint && (u[o++] = 0, u[o++] = 0, u[o++] = 0, u[o++] = 0), u[o++] = r + f, u[o++] = a, u[o++] = p.r, u[o++] = p.g, u[o++] = p.b, u[o++] = p.a, u[o++] = 1, u[o++] = 1, this.twoColorTint && (u[o++] = 0, u[o++] = 0, u[o++] = 0, u[o++] = 0), u[o++] = r + f, u[o++] = a + l, u[o++] = p.r, u[o++] = p.g, u[o++] = p.b, u[o++] = p.a, u[o++] = 1, u[o++] = 0, this.twoColorTint && (u[o++] = 0, u[o++] = 0, u[o++] = 0, u[o++] = 0), u[o++] = r, u[o++] = a + l, u[o++] = p.r, u[o++] = p.g, u[o++] = p.b, u[o++] = p.a, u[o++] = 0, u[o++] = 0, this.twoColorTint && (u[o++] = 0, u[o++] = 0, u[o++] = 0, u[o++] = 0), this.batcher.draw(n, u, this.QUAD_TRIANGLES);
      }, t.prototype.drawTextureUV = function(n, r, a, f, l, p, u, o, h, v) {
        v === void 0 && (v = null), this.enableRenderer(this.batcher), v === null && (v = this.WHITE);
        var c = this.QUAD, y = 0;
        c[y++] = r, c[y++] = a, c[y++] = v.r, c[y++] = v.g, c[y++] = v.b, c[y++] = v.a, c[y++] = p, c[y++] = u, this.twoColorTint && (c[y++] = 0, c[y++] = 0, c[y++] = 0, c[y++] = 0), c[y++] = r + f, c[y++] = a, c[y++] = v.r, c[y++] = v.g, c[y++] = v.b, c[y++] = v.a, c[y++] = o, c[y++] = u, this.twoColorTint && (c[y++] = 0, c[y++] = 0, c[y++] = 0, c[y++] = 0), c[y++] = r + f, c[y++] = a + l, c[y++] = v.r, c[y++] = v.g, c[y++] = v.b, c[y++] = v.a, c[y++] = o, c[y++] = h, this.twoColorTint && (c[y++] = 0, c[y++] = 0, c[y++] = 0, c[y++] = 0), c[y++] = r, c[y++] = a + l, c[y++] = v.r, c[y++] = v.g, c[y++] = v.b, c[y++] = v.a, c[y++] = p, c[y++] = h, this.twoColorTint && (c[y++] = 0, c[y++] = 0, c[y++] = 0, c[y++] = 0), this.batcher.draw(n, c, this.QUAD_TRIANGLES);
      }, t.prototype.drawTextureRotated = function(n, r, a, f, l, p, u, o, h, v) {
        h === void 0 && (h = null), this.enableRenderer(this.batcher), h === null && (h = this.WHITE);
        var c = this.QUAD, y = r + p, M = a + u, g = -p, w = -u, E = f - p, x = l - u, S = g, m = w, A = g, I = x, T = E, O = x, R = E, D = w, B = 0, P = 0, C = 0, k = 0, U = 0, V = 0, j = 0, Y = 0;
        if (o != 0) {
          var X = s.MathUtils.cosDeg(o), _ = s.MathUtils.sinDeg(o);
          B = X * S - _ * m, P = _ * S + X * m, j = X * A - _ * I, Y = _ * A + X * I, U = X * T - _ * O, V = _ * T + X * O, C = U + (B - j), k = V + (P - Y);
        } else
          B = S, P = m, j = A, Y = I, U = T, V = O, C = R, k = D;
        B += y, P += M, C += y, k += M, U += y, V += M, j += y, Y += M;
        var W = 0;
        c[W++] = B, c[W++] = P, c[W++] = h.r, c[W++] = h.g, c[W++] = h.b, c[W++] = h.a, c[W++] = 0, c[W++] = 1, this.twoColorTint && (c[W++] = 0, c[W++] = 0, c[W++] = 0, c[W++] = 0), c[W++] = C, c[W++] = k, c[W++] = h.r, c[W++] = h.g, c[W++] = h.b, c[W++] = h.a, c[W++] = 1, c[W++] = 1, this.twoColorTint && (c[W++] = 0, c[W++] = 0, c[W++] = 0, c[W++] = 0), c[W++] = U, c[W++] = V, c[W++] = h.r, c[W++] = h.g, c[W++] = h.b, c[W++] = h.a, c[W++] = 1, c[W++] = 0, this.twoColorTint && (c[W++] = 0, c[W++] = 0, c[W++] = 0, c[W++] = 0), c[W++] = j, c[W++] = Y, c[W++] = h.r, c[W++] = h.g, c[W++] = h.b, c[W++] = h.a, c[W++] = 0, c[W++] = 0, this.twoColorTint && (c[W++] = 0, c[W++] = 0, c[W++] = 0, c[W++] = 0), this.batcher.draw(n, c, this.QUAD_TRIANGLES);
      }, t.prototype.drawRegion = function(n, r, a, f, l, p, u) {
        p === void 0 && (p = null), this.enableRenderer(this.batcher), p === null && (p = this.WHITE);
        var o = this.QUAD, h = 0;
        o[h++] = r, o[h++] = a, o[h++] = p.r, o[h++] = p.g, o[h++] = p.b, o[h++] = p.a, o[h++] = n.u, o[h++] = n.v2, this.twoColorTint && (o[h++] = 0, o[h++] = 0, o[h++] = 0, o[h++] = 0), o[h++] = r + f, o[h++] = a, o[h++] = p.r, o[h++] = p.g, o[h++] = p.b, o[h++] = p.a, o[h++] = n.u2, o[h++] = n.v2, this.twoColorTint && (o[h++] = 0, o[h++] = 0, o[h++] = 0, o[h++] = 0), o[h++] = r + f, o[h++] = a + l, o[h++] = p.r, o[h++] = p.g, o[h++] = p.b, o[h++] = p.a, o[h++] = n.u2, o[h++] = n.v, this.twoColorTint && (o[h++] = 0, o[h++] = 0, o[h++] = 0, o[h++] = 0), o[h++] = r, o[h++] = a + l, o[h++] = p.r, o[h++] = p.g, o[h++] = p.b, o[h++] = p.a, o[h++] = n.u, o[h++] = n.v, this.twoColorTint && (o[h++] = 0, o[h++] = 0, o[h++] = 0, o[h++] = 0), this.batcher.draw(n.texture, o, this.QUAD_TRIANGLES);
      }, t.prototype.line = function(n, r, a, f, l, p) {
        l === void 0 && (l = null), this.enableRenderer(this.shapes), this.shapes.line(n, r, a, f, l);
      }, t.prototype.triangle = function(n, r, a, f, l, p, u, o, h, v) {
        o === void 0 && (o = null), h === void 0 && (h = null), v === void 0 && (v = null), this.enableRenderer(this.shapes), this.shapes.triangle(n, r, a, f, l, p, u, o, h, v);
      }, t.prototype.quad = function(n, r, a, f, l, p, u, o, h, v, c, y, M) {
        v === void 0 && (v = null), c === void 0 && (c = null), y === void 0 && (y = null), M === void 0 && (M = null), this.enableRenderer(this.shapes), this.shapes.quad(n, r, a, f, l, p, u, o, h, v, c, y, M);
      }, t.prototype.rect = function(n, r, a, f, l, p) {
        p === void 0 && (p = null), this.enableRenderer(this.shapes), this.shapes.rect(n, r, a, f, l, p);
      }, t.prototype.rectLine = function(n, r, a, f, l, p, u) {
        u === void 0 && (u = null), this.enableRenderer(this.shapes), this.shapes.rectLine(n, r, a, f, l, p, u);
      }, t.prototype.polygon = function(n, r, a, f) {
        f === void 0 && (f = null), this.enableRenderer(this.shapes), this.shapes.polygon(n, r, a, f);
      }, t.prototype.circle = function(n, r, a, f, l, p) {
        l === void 0 && (l = null), p === void 0 && (p = 0), this.enableRenderer(this.shapes), this.shapes.circle(n, r, a, f, l, p);
      }, t.prototype.curve = function(n, r, a, f, l, p, u, o, h, v) {
        v === void 0 && (v = null), this.enableRenderer(this.shapes), this.shapes.curve(n, r, a, f, l, p, u, o, h, v);
      }, t.prototype.end = function() {
        this.activeRenderer === this.batcher ? this.batcher.end() : this.activeRenderer === this.shapes && this.shapes.end(), this.activeRenderer = null;
      }, t.prototype.resize = function(n) {
        var r = this.canvas, a = r.clientWidth, f = r.clientHeight;
        if ((r.width != a || r.height != f) && (r.width = a, r.height = f), this.context.gl.viewport(0, 0, r.width, r.height), n !== i.Stretch) {
          if (n === i.Expand)
            this.camera.setViewport(a, f);
          else if (n === i.Fit) {
            var l = r.width, p = r.height, u = this.camera.viewportWidth, o = this.camera.viewportHeight, h = o / u, v = p / l, c = h < v ? u / l : o / p;
            this.camera.viewportWidth = l * c, this.camera.viewportHeight = p * c;
          }
        }
        this.camera.update();
      }, t.prototype.enableRenderer = function(n) {
        this.activeRenderer !== n && (this.end(), n instanceof e.PolygonBatcher ? (this.batcherShader.bind(), this.batcherShader.setUniform4x4f(e.Shader.MVP_MATRIX, this.camera.projectionView.values), this.batcherShader.setUniformi("u_texture", 0), this.batcher.begin(this.batcherShader), this.activeRenderer = this.batcher) : n instanceof e.ShapeRenderer ? (this.shapesShader.bind(), this.shapesShader.setUniform4x4f(e.Shader.MVP_MATRIX, this.camera.projectionView.values), this.shapes.begin(this.shapesShader), this.activeRenderer = this.shapes) : this.activeRenderer = this.skeletonDebugRenderer);
      }, t.prototype.dispose = function() {
        this.batcher.dispose(), this.batcherShader.dispose(), this.shapes.dispose(), this.shapesShader.dispose(), this.skeletonDebugRenderer.dispose();
      }, t;
    })();
    e.SceneRenderer = d;
    var i;
    (function(t) {
      t[t.Stretch = 0] = "Stretch", t[t.Expand = 1] = "Expand", t[t.Fit = 2] = "Fit";
    })(i = e.ResizeMode || (e.ResizeMode = {}));
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t, n, r) {
        this.vertexShader = n, this.fragmentShader = r, this.vs = null, this.fs = null, this.program = null, this.tmp2x2 = new Float32Array(4), this.tmp3x3 = new Float32Array(9), this.tmp4x4 = new Float32Array(16), this.vsSource = n, this.fsSource = r, this.context = t instanceof e.ManagedWebGLRenderingContext ? t : new e.ManagedWebGLRenderingContext(t), this.context.addRestorable(this), this.compile();
      }
      return i.prototype.getProgram = function() {
        return this.program;
      }, i.prototype.getVertexShader = function() {
        return this.vertexShader;
      }, i.prototype.getFragmentShader = function() {
        return this.fragmentShader;
      }, i.prototype.getVertexShaderSource = function() {
        return this.vsSource;
      }, i.prototype.getFragmentSource = function() {
        return this.fsSource;
      }, i.prototype.compile = function() {
        var t = this.context.gl;
        try {
          this.vs = this.compileShader(t.VERTEX_SHADER, this.vertexShader), this.fs = this.compileShader(t.FRAGMENT_SHADER, this.fragmentShader), this.program = this.compileProgram(this.vs, this.fs);
        } catch (n) {
          throw this.dispose(), n;
        }
      }, i.prototype.compileShader = function(t, n) {
        var r = this.context.gl, a = r.createShader(t);
        if (r.shaderSource(a, n), r.compileShader(a), !r.getShaderParameter(a, r.COMPILE_STATUS)) {
          var f = "Couldn't compile shader: " + r.getShaderInfoLog(a);
          if (r.deleteShader(a), !r.isContextLost())
            throw new Error(f);
        }
        return a;
      }, i.prototype.compileProgram = function(t, n) {
        var r = this.context.gl, a = r.createProgram();
        if (r.attachShader(a, t), r.attachShader(a, n), r.linkProgram(a), !r.getProgramParameter(a, r.LINK_STATUS)) {
          var f = "Couldn't compile shader program: " + r.getProgramInfoLog(a);
          if (r.deleteProgram(a), !r.isContextLost())
            throw new Error(f);
        }
        return a;
      }, i.prototype.restore = function() {
        this.compile();
      }, i.prototype.bind = function() {
        this.context.gl.useProgram(this.program);
      }, i.prototype.unbind = function() {
        this.context.gl.useProgram(null);
      }, i.prototype.setUniformi = function(t, n) {
        this.context.gl.uniform1i(this.getUniformLocation(t), n);
      }, i.prototype.setUniformf = function(t, n) {
        this.context.gl.uniform1f(this.getUniformLocation(t), n);
      }, i.prototype.setUniform2f = function(t, n, r) {
        this.context.gl.uniform2f(this.getUniformLocation(t), n, r);
      }, i.prototype.setUniform3f = function(t, n, r, a) {
        this.context.gl.uniform3f(this.getUniformLocation(t), n, r, a);
      }, i.prototype.setUniform4f = function(t, n, r, a, f) {
        this.context.gl.uniform4f(this.getUniformLocation(t), n, r, a, f);
      }, i.prototype.setUniform2x2f = function(t, n) {
        var r = this.context.gl;
        this.tmp2x2.set(n), r.uniformMatrix2fv(this.getUniformLocation(t), !1, this.tmp2x2);
      }, i.prototype.setUniform3x3f = function(t, n) {
        var r = this.context.gl;
        this.tmp3x3.set(n), r.uniformMatrix3fv(this.getUniformLocation(t), !1, this.tmp3x3);
      }, i.prototype.setUniform4x4f = function(t, n) {
        var r = this.context.gl;
        this.tmp4x4.set(n), r.uniformMatrix4fv(this.getUniformLocation(t), !1, this.tmp4x4);
      }, i.prototype.getUniformLocation = function(t) {
        var n = this.context.gl, r = n.getUniformLocation(this.program, t);
        if (!r && !n.isContextLost())
          throw new Error("Couldn't find location for uniform " + t);
        return r;
      }, i.prototype.getAttributeLocation = function(t) {
        var n = this.context.gl, r = n.getAttribLocation(this.program, t);
        if (r == -1 && !n.isContextLost())
          throw new Error("Couldn't find location for attribute " + t);
        return r;
      }, i.prototype.dispose = function() {
        this.context.removeRestorable(this);
        var t = this.context.gl;
        this.vs && (t.deleteShader(this.vs), this.vs = null), this.fs && (t.deleteShader(this.fs), this.fs = null), this.program && (t.deleteProgram(this.program), this.program = null);
      }, i.newColoredTextured = function(t) {
        var n = `
				attribute vec4 ` + i.POSITION + `;
				attribute vec4 ` + i.COLOR + `;
				attribute vec2 ` + i.TEXCOORDS + `;
				uniform mat4 ` + i.MVP_MATRIX + `;
				varying vec4 v_color;
				varying vec2 v_texCoords;

				void main () {
					v_color = ` + i.COLOR + `;
					v_texCoords = ` + i.TEXCOORDS + `;
					gl_Position = ` + i.MVP_MATRIX + " * " + i.POSITION + `;
				}
			`, r = `
				#ifdef GL_ES
					#define LOWP lowp
					precision mediump float;
				#else
					#define LOWP
				#endif
				varying LOWP vec4 v_color;
				varying vec2 v_texCoords;
				uniform sampler2D u_texture;

				void main () {
					gl_FragColor = v_color * texture2D(u_texture, v_texCoords);
				}
			`;
        return new i(t, n, r);
      }, i.newTwoColoredTextured = function(t) {
        var n = `
				attribute vec4 ` + i.POSITION + `;
				attribute vec4 ` + i.COLOR + `;
				attribute vec4 ` + i.COLOR2 + `;
				attribute vec2 ` + i.TEXCOORDS + `;
				uniform mat4 ` + i.MVP_MATRIX + `;
				varying vec4 v_light;
				varying vec4 v_dark;
				varying vec2 v_texCoords;

				void main () {
					v_light = ` + i.COLOR + `;
					v_dark = ` + i.COLOR2 + `;
					v_texCoords = ` + i.TEXCOORDS + `;
					gl_Position = ` + i.MVP_MATRIX + " * " + i.POSITION + `;
				}
			`, r = `
				#ifdef GL_ES
					#define LOWP lowp
					precision mediump float;
				#else
					#define LOWP
				#endif
				varying LOWP vec4 v_light;
				varying LOWP vec4 v_dark;
				varying vec2 v_texCoords;
				uniform sampler2D u_texture;

				void main () {
					vec4 texColor = texture2D(u_texture, v_texCoords);
					gl_FragColor.a = texColor.a * v_light.a;
					gl_FragColor.rgb = ((texColor.a - 1.0) * v_dark.a + 1.0 - texColor.rgb) * v_dark.rgb + texColor.rgb * v_light.rgb;
				}
			`;
        return new i(t, n, r);
      }, i.newColored = function(t) {
        var n = `
				attribute vec4 ` + i.POSITION + `;
				attribute vec4 ` + i.COLOR + `;
				uniform mat4 ` + i.MVP_MATRIX + `;
				varying vec4 v_color;

				void main () {
					v_color = ` + i.COLOR + `;
					gl_Position = ` + i.MVP_MATRIX + " * " + i.POSITION + `;
				}
			`, r = `
				#ifdef GL_ES
					#define LOWP lowp
					precision mediump float;
				#else
					#define LOWP
				#endif
				varying LOWP vec4 v_color;

				void main () {
					gl_FragColor = v_color;
				}
			`;
        return new i(t, n, r);
      }, i.MVP_MATRIX = "u_projTrans", i.POSITION = "a_position", i.COLOR = "a_color", i.COLOR2 = "a_color2", i.TEXCOORDS = "a_texCoords", i.SAMPLER = "u_texture", i;
    })();
    e.Shader = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function t(n, r) {
        if (r === void 0 && (r = 10920), this.isDrawing = !1, this.shapeType = i.Filled, this.color = new s.Color(1, 1, 1, 1), this.vertexIndex = 0, this.tmp = new s.Vector2(), r > 10920)
          throw new Error("Can't have more than 10920 triangles per batch: " + r);
        this.context = n instanceof e.ManagedWebGLRenderingContext ? n : new e.ManagedWebGLRenderingContext(n), this.mesh = new e.Mesh(n, [new e.Position2Attribute(), new e.ColorAttribute()], r, 0), this.srcBlend = this.context.gl.SRC_ALPHA, this.dstBlend = this.context.gl.ONE_MINUS_SRC_ALPHA;
      }
      return t.prototype.begin = function(n) {
        if (this.isDrawing)
          throw new Error("ShapeRenderer.begin() has already been called");
        this.shader = n, this.vertexIndex = 0, this.isDrawing = !0;
        var r = this.context.gl;
        r.enable(r.BLEND), r.blendFunc(this.srcBlend, this.dstBlend);
      }, t.prototype.setBlendMode = function(n, r) {
        var a = this.context.gl;
        this.srcBlend = n, this.dstBlend = r, this.isDrawing && (this.flush(), a.blendFunc(this.srcBlend, this.dstBlend));
      }, t.prototype.setColor = function(n) {
        this.color.setFromColor(n);
      }, t.prototype.setColorWith = function(n, r, a, f) {
        this.color.set(n, r, a, f);
      }, t.prototype.point = function(n, r, a) {
        a === void 0 && (a = null), this.check(i.Point, 1), a === null && (a = this.color), this.vertex(n, r, a);
      }, t.prototype.line = function(n, r, a, f, l) {
        l === void 0 && (l = null), this.check(i.Line, 2), this.mesh.getVertices(), this.vertexIndex, l === null && (l = this.color), this.vertex(n, r, l), this.vertex(a, f, l);
      }, t.prototype.triangle = function(n, r, a, f, l, p, u, o, h, v) {
        o === void 0 && (o = null), h === void 0 && (h = null), v === void 0 && (v = null), this.check(n ? i.Filled : i.Line, 3), this.mesh.getVertices(), this.vertexIndex, o === null && (o = this.color), h === null && (h = this.color), v === null && (v = this.color), n ? (this.vertex(r, a, o), this.vertex(f, l, h), this.vertex(p, u, v)) : (this.vertex(r, a, o), this.vertex(f, l, h), this.vertex(f, l, o), this.vertex(p, u, h), this.vertex(p, u, o), this.vertex(r, a, h));
      }, t.prototype.quad = function(n, r, a, f, l, p, u, o, h, v, c, y, M) {
        v === void 0 && (v = null), c === void 0 && (c = null), y === void 0 && (y = null), M === void 0 && (M = null), this.check(n ? i.Filled : i.Line, 3), this.mesh.getVertices(), this.vertexIndex, v === null && (v = this.color), c === null && (c = this.color), y === null && (y = this.color), M === null && (M = this.color), n ? (this.vertex(r, a, v), this.vertex(f, l, c), this.vertex(p, u, y), this.vertex(p, u, y), this.vertex(o, h, M), this.vertex(r, a, v)) : (this.vertex(r, a, v), this.vertex(f, l, c), this.vertex(f, l, c), this.vertex(p, u, y), this.vertex(p, u, y), this.vertex(o, h, M), this.vertex(o, h, M), this.vertex(r, a, v));
      }, t.prototype.rect = function(n, r, a, f, l, p) {
        p === void 0 && (p = null), this.quad(n, r, a, r + f, a, r + f, a + l, r, a + l, p, p, p, p);
      }, t.prototype.rectLine = function(n, r, a, f, l, p, u) {
        u === void 0 && (u = null), this.check(n ? i.Filled : i.Line, 8), u === null && (u = this.color);
        var o = this.tmp.set(l - a, r - f);
        o.normalize(), p *= 0.5;
        var h = o.x * p, v = o.y * p;
        n ? (this.vertex(r + h, a + v, u), this.vertex(r - h, a - v, u), this.vertex(f + h, l + v, u), this.vertex(f - h, l - v, u), this.vertex(f + h, l + v, u), this.vertex(r - h, a - v, u)) : (this.vertex(r + h, a + v, u), this.vertex(r - h, a - v, u), this.vertex(f + h, l + v, u), this.vertex(f - h, l - v, u), this.vertex(f + h, l + v, u), this.vertex(r + h, a + v, u), this.vertex(f - h, l - v, u), this.vertex(r - h, a - v, u));
      }, t.prototype.x = function(n, r, a) {
        this.line(n - a, r - a, n + a, r + a), this.line(n - a, r + a, n + a, r - a);
      }, t.prototype.polygon = function(n, r, a, f) {
        if (f === void 0 && (f = null), a < 3)
          throw new Error("Polygon must contain at least 3 vertices");
        this.check(i.Line, a * 2), f === null && (f = this.color), this.mesh.getVertices(), this.vertexIndex, r <<= 1, a <<= 1;
        for (var l = n[r], p = n[r + 1], u = r + a, o = r, h = r + a - 2; o < h; o += 2) {
          var v = n[o], c = n[o + 1], y = 0, M = 0;
          o + 2 >= u ? (y = l, M = p) : (y = n[o + 2], M = n[o + 3]), this.vertex(v, c, f), this.vertex(y, M, f);
        }
      }, t.prototype.circle = function(n, r, a, f, l, p) {
        if (l === void 0 && (l = null), p === void 0 && (p = 0), p === 0 && (p = Math.max(1, 6 * s.MathUtils.cbrt(f) | 0)), p <= 0)
          throw new Error("segments must be > 0.");
        l === null && (l = this.color);
        var u = 2 * s.MathUtils.PI / p, o = Math.cos(u), h = Math.sin(u), v = f, c = 0;
        if (n) {
          this.check(i.Filled, p * 3 + 3), p--;
          for (var y = 0; y < p; y++) {
            this.vertex(r, a, l), this.vertex(r + v, a + c, l);
            var g = v;
            v = o * v - h * c, c = h * g + o * c, this.vertex(r + v, a + c, l);
          }
          this.vertex(r, a, l), this.vertex(r + v, a + c, l);
        } else {
          this.check(i.Line, p * 2 + 2);
          for (var y = 0; y < p; y++) {
            this.vertex(r + v, a + c, l);
            var M = v;
            v = o * v - h * c, c = h * M + o * c, this.vertex(r + v, a + c, l);
          }
          this.vertex(r + v, a + c, l);
        }
        v = f, c = 0, this.vertex(r + v, a + c, l);
      }, t.prototype.curve = function(n, r, a, f, l, p, u, o, h, v) {
        v === void 0 && (v = null), this.check(i.Line, h * 2 + 2), v === null && (v = this.color);
        for (var c = 1 / h, y = c * c, M = c * c * c, g = 3 * c, w = 3 * y, E = 6 * y, x = 6 * M, S = n - a * 2 + l, m = r - f * 2 + p, A = (a - l) * 3 - n + u, I = (f - p) * 3 - r + o, T = n, O = r, R = (a - n) * g + S * w + A * M, D = (f - r) * g + m * w + I * M, B = S * E + A * x, P = m * E + I * x, C = A * x, k = I * x; h-- > 0; )
          this.vertex(T, O, v), T += R, O += D, R += B, D += P, B += C, P += k, this.vertex(T, O, v);
        this.vertex(T, O, v), this.vertex(u, o, v);
      }, t.prototype.vertex = function(n, r, a) {
        var f = this.vertexIndex, l = this.mesh.getVertices();
        l[f++] = n, l[f++] = r, l[f++] = a.r, l[f++] = a.g, l[f++] = a.b, l[f++] = a.a, this.vertexIndex = f;
      }, t.prototype.end = function() {
        if (!this.isDrawing)
          throw new Error("ShapeRenderer.begin() has not been called");
        this.flush(), this.context.gl.disable(this.context.gl.BLEND), this.isDrawing = !1;
      }, t.prototype.flush = function() {
        this.vertexIndex != 0 && (this.mesh.setVerticesLength(this.vertexIndex), this.mesh.draw(this.shader, this.shapeType), this.vertexIndex = 0);
      }, t.prototype.check = function(n, r) {
        if (!this.isDrawing)
          throw new Error("ShapeRenderer.begin() has not been called");
        if (this.shapeType == n)
          if (this.mesh.maxVertices() - this.mesh.numVertices() < r)
            this.flush();
          else
            return;
        else
          this.flush(), this.shapeType = n;
      }, t.prototype.dispose = function() {
        this.mesh.dispose();
      }, t;
    })();
    e.ShapeRenderer = d;
    var i;
    (function(t) {
      t[t.Point = 0] = "Point", t[t.Line = 1] = "Line", t[t.Filled = 4] = "Filled";
    })(i = e.ShapeType || (e.ShapeType = {}));
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t) {
        this.boneLineColor = new s.Color(1, 0, 0, 1), this.boneOriginColor = new s.Color(0, 1, 0, 1), this.attachmentLineColor = new s.Color(0, 0, 1, 0.5), this.triangleLineColor = new s.Color(1, 0.64, 0, 0.5), this.pathColor = new s.Color().setFromString("FF7F00"), this.clipColor = new s.Color(0.8, 0, 0, 2), this.aabbColor = new s.Color(0, 1, 0, 0.5), this.drawBones = !0, this.drawRegionAttachments = !0, this.drawBoundingBoxes = !0, this.drawMeshHull = !0, this.drawMeshTriangles = !0, this.drawPaths = !0, this.drawSkeletonXY = !1, this.drawClipping = !0, this.premultipliedAlpha = !1, this.scale = 1, this.boneWidth = 2, this.bounds = new s.SkeletonBounds(), this.temp = new Array(), this.vertices = s.Utils.newFloatArray(2048), this.context = t instanceof e.ManagedWebGLRenderingContext ? t : new e.ManagedWebGLRenderingContext(t);
      }
      return i.prototype.draw = function(t, n, r) {
        r === void 0 && (r = null);
        var a = n.x, f = n.y, l = this.context.gl, p = this.premultipliedAlpha ? l.ONE : l.SRC_ALPHA;
        t.setBlendMode(p, l.ONE_MINUS_SRC_ALPHA);
        var u = n.bones;
        if (this.drawBones) {
          t.setColor(this.boneLineColor);
          for (var o = 0, h = u.length; o < h; o++) {
            var v = u[o];
            if (!(r && r.indexOf(v.data.name) > -1) && v.parent != null) {
              var c = a + v.data.length * v.a + v.worldX, y = f + v.data.length * v.c + v.worldY;
              t.rectLine(!0, a + v.worldX, f + v.worldY, c, y, this.boneWidth * this.scale);
            }
          }
          this.drawSkeletonXY && t.x(a, f, 4 * this.scale);
        }
        if (this.drawRegionAttachments) {
          t.setColor(this.attachmentLineColor);
          for (var M = n.slots, o = 0, h = M.length; o < h; o++) {
            var g = M[o], w = g.getAttachment();
            if (w instanceof s.RegionAttachment) {
              var E = w, x = this.vertices;
              E.computeWorldVertices(g.bone, x, 0, 2), t.line(x[0], x[1], x[2], x[3]), t.line(x[2], x[3], x[4], x[5]), t.line(x[4], x[5], x[6], x[7]), t.line(x[6], x[7], x[0], x[1]);
            }
          }
        }
        if (this.drawMeshHull || this.drawMeshTriangles)
          for (var M = n.slots, o = 0, h = M.length; o < h; o++) {
            var g = M[o];
            if (g.bone.active) {
              var w = g.getAttachment();
              if (w instanceof s.MeshAttachment) {
                var S = w, x = this.vertices;
                S.computeWorldVertices(g, 0, S.worldVerticesLength, x, 0, 2);
                var m = S.triangles, A = S.hullLength;
                if (this.drawMeshTriangles) {
                  t.setColor(this.triangleLineColor);
                  for (var I = 0, T = m.length; I < T; I += 3) {
                    var O = m[I] * 2, R = m[I + 1] * 2, D = m[I + 2] * 2;
                    t.triangle(!1, x[O], x[O + 1], x[R], x[R + 1], x[D], x[D + 1]);
                  }
                }
                if (this.drawMeshHull && A > 0) {
                  t.setColor(this.attachmentLineColor), A = (A >> 1) * 2;
                  for (var B = x[A - 2], P = x[A - 1], I = 0, T = A; I < T; I += 2) {
                    var c = x[I], y = x[I + 1];
                    t.line(c, y, B, P), B = c, P = y;
                  }
                }
              }
            }
          }
        if (this.drawBoundingBoxes) {
          var C = this.bounds;
          C.update(n, !0), t.setColor(this.aabbColor), t.rect(!1, C.minX, C.minY, C.getWidth(), C.getHeight());
          for (var k = C.polygons, U = C.boundingBoxes, o = 0, h = k.length; o < h; o++) {
            var V = k[o];
            t.setColor(U[o].color), t.polygon(V, 0, V.length);
          }
        }
        if (this.drawPaths)
          for (var M = n.slots, o = 0, h = M.length; o < h; o++) {
            var g = M[o];
            if (g.bone.active) {
              var w = g.getAttachment();
              if (w instanceof s.PathAttachment) {
                var j = w, T = j.worldVerticesLength, Y = this.temp = s.Utils.setArraySize(this.temp, T, 0);
                j.computeWorldVertices(g, 0, T, Y, 0, 2);
                var X = this.pathColor, _ = Y[2], W = Y[3], N = 0, L = 0;
                if (j.closed) {
                  t.setColor(X);
                  var G = Y[0], z = Y[1], Z = Y[T - 2], q = Y[T - 1];
                  N = Y[T - 4], L = Y[T - 3], t.curve(_, W, G, z, Z, q, N, L, 32), t.setColor(i.LIGHT_GRAY), t.line(_, W, G, z), t.line(N, L, Z, q);
                }
                T -= 4;
                for (var I = 4; I < T; I += 6) {
                  var G = Y[I], z = Y[I + 1], Z = Y[I + 2], q = Y[I + 3];
                  N = Y[I + 4], L = Y[I + 5], t.setColor(X), t.curve(_, W, G, z, Z, q, N, L, 32), t.setColor(i.LIGHT_GRAY), t.line(_, W, G, z), t.line(N, L, Z, q), _ = N, W = L;
                }
              }
            }
          }
        if (this.drawBones) {
          t.setColor(this.boneOriginColor);
          for (var o = 0, h = u.length; o < h; o++) {
            var v = u[o];
            r && r.indexOf(v.data.name) > -1 || t.circle(!0, a + v.worldX, f + v.worldY, 3 * this.scale, i.GREEN, 8);
          }
        }
        if (this.drawClipping) {
          var M = n.slots;
          t.setColor(this.clipColor);
          for (var o = 0, h = M.length; o < h; o++) {
            var g = M[o];
            if (g.bone.active) {
              var w = g.getAttachment();
              if (w instanceof s.ClippingAttachment) {
                var Q = w, T = Q.worldVerticesLength, Y = this.temp = s.Utils.setArraySize(this.temp, T, 0);
                Q.computeWorldVertices(g, 0, T, Y, 0, 2);
                for (var tt = 0, J = Y.length; tt < J; tt += 2) {
                  var c = Y[tt], y = Y[tt + 1], N = Y[(tt + 2) % Y.length], L = Y[(tt + 3) % Y.length];
                  t.line(c, y, N, L);
                }
              }
            }
          }
        }
      }, i.prototype.dispose = function() {
      }, i.LIGHT_GRAY = new s.Color(0.7529411764705882, 0.7529411764705882, 0.7529411764705882, 1), i.GREEN = new s.Color(0, 1, 0, 1), i;
    })();
    e.SkeletonDebugRenderer = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = /* @__PURE__ */ (function() {
      function t(n, r, a) {
        this.vertices = n, this.numVertices = r, this.numFloats = a;
      }
      return t;
    })(), i = (function() {
      function t(n, r) {
        r === void 0 && (r = !0), this.premultipliedAlpha = !1, this.vertexEffect = null, this.tempColor = new s.Color(), this.tempColor2 = new s.Color(), this.vertexSize = 8, this.twoColorTint = !1, this.renderable = new d(null, 0, 0), this.clipper = new s.SkeletonClipping(), this.temp = new s.Vector2(), this.temp2 = new s.Vector2(), this.temp3 = new s.Color(), this.temp4 = new s.Color(), this.twoColorTint = r, r && (this.vertexSize += 4), this.vertices = s.Utils.newFloatArray(this.vertexSize * 1024);
      }
      return t.prototype.draw = function(n, r, a, f) {
        a === void 0 && (a = -1), f === void 0 && (f = -1);
        var l = this.clipper, p = this.premultipliedAlpha, u = this.twoColorTint, o = null, h = this.temp, v = this.temp2, c = this.temp3, y = this.temp4, M = this.renderable, g = null, w = null, E = r.drawOrder, x = null, S = r.color, m = u ? 12 : 8, A = !1;
        a == -1 && (A = !0);
        for (var I = 0, T = E.length; I < T; I++) {
          var O = l.isClipping() ? 2 : m, R = E[I];
          if (!R.bone.active) {
            l.clipEndWithSlot(R);
            continue;
          }
          if (a >= 0 && a == R.data.index && (A = !0), !A) {
            l.clipEndWithSlot(R);
            continue;
          }
          f >= 0 && f == R.data.index && (A = !1);
          var D = R.getAttachment(), B = null;
          if (D instanceof s.RegionAttachment) {
            var P = D;
            M.vertices = this.vertices, M.numVertices = 4, M.numFloats = O << 2, P.computeWorldVertices(R.bone, M.vertices, 0, O), w = t.QUAD_TRIANGLES, g = P.uvs, B = P.region.renderObject.texture, x = P.color;
          } else if (D instanceof s.MeshAttachment) {
            var C = D;
            M.vertices = this.vertices, M.numVertices = C.worldVerticesLength >> 1, M.numFloats = M.numVertices * O, M.numFloats > M.vertices.length && (M.vertices = this.vertices = s.Utils.newFloatArray(M.numFloats)), C.computeWorldVertices(R, 0, C.worldVerticesLength, M.vertices, 0, O), w = C.triangles, B = C.region.renderObject.texture, g = C.uvs, x = C.color;
          } else if (D instanceof s.ClippingAttachment) {
            var k = D;
            l.clipStart(R, k);
            continue;
          } else {
            l.clipEndWithSlot(R);
            continue;
          }
          if (B != null) {
            var U = R.color, V = this.tempColor;
            V.r = S.r * U.r * x.r, V.g = S.g * U.g * x.g, V.b = S.b * U.b * x.b, V.a = S.a * U.a * x.a, p && (V.r *= V.a, V.g *= V.a, V.b *= V.a);
            var j = this.tempColor2;
            R.darkColor == null ? j.set(0, 0, 0, 1) : (p ? (j.r = R.darkColor.r * V.a, j.g = R.darkColor.g * V.a, j.b = R.darkColor.b * V.a) : j.setFromColor(R.darkColor), j.a = p ? 1 : 0);
            var Y = R.data.blendMode;
            if (Y != o && (o = Y, n.setBlendMode(e.WebGLBlendModeConverter.getSourceGLBlendMode(o, p), e.WebGLBlendModeConverter.getDestGLBlendMode(o))), l.isClipping()) {
              l.clipTriangles(M.vertices, M.numFloats, w, w.length, g, V, j, u);
              var X = new Float32Array(l.clippedVertices), _ = l.clippedTriangles;
              if (this.vertexEffect != null) {
                var W = this.vertexEffect, N = X;
                if (u)
                  for (var L = 0, z = X.length; L < z; L += m)
                    h.x = N[L], h.y = N[L + 1], c.set(N[L + 2], N[L + 3], N[L + 4], N[L + 5]), v.x = N[L + 6], v.y = N[L + 7], y.set(N[L + 8], N[L + 9], N[L + 10], N[L + 11]), W.transform(h, v, c, y), N[L] = h.x, N[L + 1] = h.y, N[L + 2] = c.r, N[L + 3] = c.g, N[L + 4] = c.b, N[L + 5] = c.a, N[L + 6] = v.x, N[L + 7] = v.y, N[L + 8] = y.r, N[L + 9] = y.g, N[L + 10] = y.b, N[L + 11] = y.a;
                else
                  for (var L = 0, G = X.length; L < G; L += m)
                    h.x = N[L], h.y = N[L + 1], c.set(N[L + 2], N[L + 3], N[L + 4], N[L + 5]), v.x = N[L + 6], v.y = N[L + 7], y.set(0, 0, 0, 0), W.transform(h, v, c, y), N[L] = h.x, N[L + 1] = h.y, N[L + 2] = c.r, N[L + 3] = c.g, N[L + 4] = c.b, N[L + 5] = c.a, N[L + 6] = v.x, N[L + 7] = v.y;
              }
              n.draw(B, X, _);
            } else {
              var N = M.vertices;
              if (this.vertexEffect != null) {
                var W = this.vertexEffect;
                if (u)
                  for (var L = 0, Z = 0, Q = M.numFloats; L < Q; L += m, Z += 2)
                    h.x = N[L], h.y = N[L + 1], v.x = g[Z], v.y = g[Z + 1], c.setFromColor(V), y.setFromColor(j), W.transform(h, v, c, y), N[L] = h.x, N[L + 1] = h.y, N[L + 2] = c.r, N[L + 3] = c.g, N[L + 4] = c.b, N[L + 5] = c.a, N[L + 6] = v.x, N[L + 7] = v.y, N[L + 8] = y.r, N[L + 9] = y.g, N[L + 10] = y.b, N[L + 11] = y.a;
                else
                  for (var L = 0, Z = 0, q = M.numFloats; L < q; L += m, Z += 2)
                    h.x = N[L], h.y = N[L + 1], v.x = g[Z], v.y = g[Z + 1], c.setFromColor(V), y.set(0, 0, 0, 0), W.transform(h, v, c, y), N[L] = h.x, N[L + 1] = h.y, N[L + 2] = c.r, N[L + 3] = c.g, N[L + 4] = c.b, N[L + 5] = c.a, N[L + 6] = v.x, N[L + 7] = v.y;
              } else if (u)
                for (var L = 2, Z = 0, J = M.numFloats; L < J; L += m, Z += 2)
                  N[L] = V.r, N[L + 1] = V.g, N[L + 2] = V.b, N[L + 3] = V.a, N[L + 4] = g[Z], N[L + 5] = g[Z + 1], N[L + 6] = j.r, N[L + 7] = j.g, N[L + 8] = j.b, N[L + 9] = j.a;
              else
                for (var L = 2, Z = 0, tt = M.numFloats; L < tt; L += m, Z += 2)
                  N[L] = V.r, N[L + 1] = V.g, N[L + 2] = V.b, N[L + 3] = V.a, N[L + 4] = g[Z], N[L + 5] = g[Z + 1];
              var at = M.vertices.subarray(0, M.numFloats);
              n.draw(B, at, w);
            }
          }
          l.clipEndWithSlot(R);
        }
        l.clipEnd();
      }, t.QUAD_TRIANGLES = [0, 1, 2, 2, 3, 0], t;
    })();
    e.SkeletonRenderer = i;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function i(t, n, r) {
        t === void 0 && (t = 0), n === void 0 && (n = 0), r === void 0 && (r = 0), this.x = 0, this.y = 0, this.z = 0, this.x = t, this.y = n, this.z = r;
      }
      return i.prototype.setFrom = function(t) {
        return this.x = t.x, this.y = t.y, this.z = t.z, this;
      }, i.prototype.set = function(t, n, r) {
        return this.x = t, this.y = n, this.z = r, this;
      }, i.prototype.add = function(t) {
        return this.x += t.x, this.y += t.y, this.z += t.z, this;
      }, i.prototype.sub = function(t) {
        return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
      }, i.prototype.scale = function(t) {
        return this.x *= t, this.y *= t, this.z *= t, this;
      }, i.prototype.normalize = function() {
        var t = this.length();
        return t == 0 ? this : (t = 1 / t, this.x *= t, this.y *= t, this.z *= t, this);
      }, i.prototype.cross = function(t) {
        return this.set(this.y * t.z - this.z * t.y, this.z * t.x - this.x * t.z, this.x * t.y - this.y * t.x);
      }, i.prototype.multiply = function(t) {
        var n = t.values;
        return this.set(this.x * n[e.M00] + this.y * n[e.M01] + this.z * n[e.M02] + n[e.M03], this.x * n[e.M10] + this.y * n[e.M11] + this.z * n[e.M12] + n[e.M13], this.x * n[e.M20] + this.y * n[e.M21] + this.z * n[e.M22] + n[e.M23]);
      }, i.prototype.project = function(t) {
        var n = t.values, r = 1 / (this.x * n[e.M30] + this.y * n[e.M31] + this.z * n[e.M32] + n[e.M33]);
        return this.set((this.x * n[e.M00] + this.y * n[e.M01] + this.z * n[e.M02] + n[e.M03]) * r, (this.x * n[e.M10] + this.y * n[e.M11] + this.z * n[e.M12] + n[e.M13]) * r, (this.x * n[e.M20] + this.y * n[e.M21] + this.z * n[e.M22] + n[e.M23]) * r);
      }, i.prototype.dot = function(t) {
        return this.x * t.x + this.y * t.y + this.z * t.z;
      }, i.prototype.length = function() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
      }, i.prototype.distance = function(t) {
        var n = t.x - this.x, r = t.y - this.y, a = t.z - this.z;
        return Math.sqrt(n * n + r * r + a * a);
      }, i;
    })();
    e.Vector3 = d;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  (function(e) {
    var d = (function() {
      function t(n, r) {
        r === void 0 && (r = { alpha: "true" }), this.restorables = new Array(), n instanceof WebGLRenderingContext || n instanceof WebGL2RenderingContext ? (this.gl = n, this.canvas = this.gl.canvas) : this.setupCanvas(n, r);
      }
      return t.prototype.setupCanvas = function(n, r) {
        var a = this;
        this.gl = n.getContext("webgl2", r) || n.getContext("webgl", r), this.canvas = n, n.addEventListener("webglcontextlost", function(f) {
          f && f.preventDefault();
        }), n.addEventListener("webglcontextrestored", function(f) {
          for (var l = 0, p = a.restorables.length; l < p; l++)
            a.restorables[l].restore();
        });
      }, t.prototype.addRestorable = function(n) {
        this.restorables.push(n);
      }, t.prototype.removeRestorable = function(n) {
        var r = this.restorables.indexOf(n);
        r > -1 && this.restorables.splice(r, 1);
      }, t;
    })();
    e.ManagedWebGLRenderingContext = d;
    var i = (function() {
      function t() {
      }
      return t.getDestGLBlendMode = function(n) {
        switch (n) {
          case s.BlendMode.Normal:
            return t.ONE_MINUS_SRC_ALPHA;
          case s.BlendMode.Additive:
            return t.ONE;
          case s.BlendMode.Multiply:
            return t.ONE_MINUS_SRC_ALPHA;
          case s.BlendMode.Screen:
            return t.ONE_MINUS_SRC_ALPHA;
          default:
            throw new Error("Unknown blend mode: " + n);
        }
      }, t.getSourceGLBlendMode = function(n, r) {
        switch (r === void 0 && (r = !1), n) {
          case s.BlendMode.Normal:
            return r ? t.ONE : t.SRC_ALPHA;
          case s.BlendMode.Additive:
            return r ? t.ONE : t.SRC_ALPHA;
          case s.BlendMode.Multiply:
            return t.DST_COLOR;
          case s.BlendMode.Screen:
            return t.ONE;
          default:
            throw new Error("Unknown blend mode: " + n);
        }
      }, t.ZERO = 0, t.ONE = 1, t.SRC_COLOR = 768, t.ONE_MINUS_SRC_COLOR = 769, t.SRC_ALPHA = 770, t.ONE_MINUS_SRC_ALPHA = 771, t.DST_ALPHA = 772, t.ONE_MINUS_DST_ALPHA = 773, t.DST_COLOR = 774, t;
    })();
    e.WebGLBlendModeConverter = i;
  })(s.webgl || (s.webgl = {}));
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function u(o, h, v) {
      this.player = o, this.dom = f(`
				<div class="spine-player-popup spine-player-hidden">
				</div>
			`), this.dom.innerHTML = v, h.appendChild(this.dom);
    }
    return u.prototype.show = function(o) {
      var h = this;
      this.dom.classList.remove("spine-player-hidden");
      var v = !1, c = function() {
        v || requestAnimationFrame(c);
        var g = Math.abs(h.dom.getBoundingClientRect().bottom - h.player.getBoundingClientRect().bottom), w = Math.abs(h.dom.getBoundingClientRect().right - h.player.getBoundingClientRect().right), E = h.player.clientHeight - g - w;
        h.dom.style.maxHeight = E + "px";
      };
      requestAnimationFrame(c);
      var y = !0, M = function(g) {
        if (y) {
          y = !1;
          return;
        }
        n(h.dom, g.target) || (h.dom.remove(), window.removeEventListener("click", M), o(), v = !0);
      };
      window.addEventListener("click", M);
    }, u;
  })(), d = (function() {
    function u(o) {
      this.text = o, this.enabled = !1;
    }
    return u.prototype.render = function() {
      var o = this;
      return this.switch = f(`
				<div class="spine-player-switch">
					<span class="spine-player-switch-text">` + this.text + `</span>
					<div class="spine-player-switch-knob-area">
						<div class="spine-player-switch-knob"></div>
					</div>
				</div>
			`), this.switch.addEventListener("click", function() {
        o.setEnabled(!o.enabled), o.change && o.change(o.enabled);
      }), this.switch;
    }, u.prototype.setEnabled = function(o) {
      o ? this.switch.classList.add("active") : this.switch.classList.remove("active"), this.enabled = o;
    }, u.prototype.isEnabled = function() {
      return this.enabled;
    }, u;
  })(), i = (function() {
    function u(o, h, v) {
      o === void 0 && (o = 0), h === void 0 && (h = 0.1), v === void 0 && (v = !1), this.snaps = o, this.snapPercentage = h, this.big = v;
    }
    return u.prototype.render = function() {
      var o = this;
      this.slider = f(`
				<div class="spine-player-slider ` + (this.big ? "big" : "") + `">
					<div class="spine-player-slider-value"></div>
					<!--<div class="spine-player-slider-knob"></div>-->
				</div>
			`), this.value = a(this.slider, "spine-player-slider-value")[0], this.setValue(0);
      var h = new s.webgl.Input(this.slider), v = !1;
      return h.addListener({
        down: function(c, y) {
          v = !0, o.value.classList.add("hovering");
        },
        up: function(c, y) {
          v = !1;
          var M = c / o.slider.clientWidth;
          M = M = Math.max(0, Math.min(M, 1)), o.setValue(c / o.slider.clientWidth), o.change && o.change(M), o.value.classList.remove("hovering");
        },
        moved: function(c, y) {
          if (v) {
            var M = c / o.slider.clientWidth;
            M = Math.max(0, Math.min(M, 1)), M = o.setValue(c / o.slider.clientWidth), o.change && o.change(M);
          }
        },
        dragged: function(c, y) {
          var M = c / o.slider.clientWidth;
          M = Math.max(0, Math.min(M, 1)), M = o.setValue(c / o.slider.clientWidth), o.change && o.change(M);
        }
      }), this.slider;
    }, u.prototype.setValue = function(o) {
      if (o = Math.max(0, Math.min(1, o)), this.snaps > 0) {
        var h = o % (1 / this.snaps);
        h < 1 / this.snaps * this.snapPercentage ? o = o - h : h > 1 / this.snaps - 1 / this.snaps * this.snapPercentage && (o = o - h + 1 / this.snaps), o = Math.max(0, Math.min(1, o));
      }
      return this.value.style.width = "" + o * 100 + "%", o;
    }, u;
  })(), t = (function() {
    function u(o, h) {
      this.config = h, this.paused = !0, this.playTime = 0, this.speed = 1, this.time = new s.TimeKeeper(), this.animationViewports = {}, this.currentViewport = null, this.previousViewport = null, this.viewportTransitionStart = 0, this.stopRequestAnimationFrame = !1, this.cancelId = 0, typeof o == "string" ? this.parent = document.getElementById(o) : this.parent = o, this.parent.appendChild(this.render());
    }
    return u.prototype.validateConfig = function(o) {
      if (!o)
        throw new Error("Please pass a configuration to new.spine.SpinePlayer().");
      if (!o.jsonUrl && !o.skelUrl)
        throw new Error("Please specify the URL of the skeleton JSON or .skel file.");
      if (!o.atlasUrl)
        throw new Error("Please specify the URL of the atlas file.");
      if (o.alpha || (o.alpha = !1), o.backgroundColor || (o.backgroundColor = "#000000"), o.fullScreenBackgroundColor || (o.fullScreenBackgroundColor = o.backgroundColor), typeof o.premultipliedAlpha > "u" && (o.premultipliedAlpha = !0), o.success || (o.success = function(h) {
      }), o.error || (o.error = function(h, v) {
      }), o.debug || (o.debug = {
        bones: !1,
        regions: !1,
        meshes: !1,
        bounds: !1,
        clipping: !1,
        paths: !1,
        points: !1,
        hulls: !1
      }), typeof o.debug.bones > "u" && (o.debug.bones = !1), typeof o.debug.bounds > "u" && (o.debug.bounds = !1), typeof o.debug.clipping > "u" && (o.debug.clipping = !1), typeof o.debug.hulls > "u" && (o.debug.hulls = !1), typeof o.debug.paths > "u" && (o.debug.paths = !1), typeof o.debug.points > "u" && (o.debug.points = !1), typeof o.debug.regions > "u" && (o.debug.regions = !1), typeof o.debug.meshes > "u" && (o.debug.meshes = !1), o.animations && o.animation && o.animations.indexOf(o.animation) < 0)
        throw new Error("Default animation '" + o.animation + "' is not contained in the list of selectable animations " + p(JSON.stringify(this.config.animations)) + ".");
      if (o.skins && o.skin && o.skins.indexOf(o.skin) < 0)
        throw new Error("Default skin '" + o.skin + "' is not contained in the list of selectable skins " + p(JSON.stringify(this.config.skins)) + ".");
      return o.controlBones || (o.controlBones = []), typeof o.showControls > "u" && (o.showControls = !0), typeof o.defaultMix > "u" && (o.defaultMix = 0.25), o;
    }, u.prototype.showError = function(o) {
      var h = a(this.dom, "spine-player-error")[0];
      h.classList.remove("spine-player-hidden"), h.innerHTML = '<p style="text-align: center; align-self: center;">' + o + "</p>", this.config.error(this, o);
    }, u.prototype.render = function() {
      var o = this, h = this.config, v = this.dom = f(`
				<div class="spine-player">
					<canvas class="spine-player-canvas"></canvas>
					<div class="spine-player-error spine-player-hidden"></div>
					<div class="spine-player-controls spine-player-popup-parent spine-player-controls-hidden">
						<div class="spine-player-timeline">
						</div>
						<div class="spine-player-buttons">
							<button id="spine-player-button-play-pause" class="spine-player-button spine-player-button-icon-pause"></button>
							<div class="spine-player-button-spacer"></div>
							<button id="spine-player-button-speed" class="spine-player-button spine-player-button-icon-speed"></button>
							<button id="spine-player-button-animation" class="spine-player-button spine-player-button-icon-animations"></button>
							<button id="spine-player-button-skin" class="spine-player-button spine-player-button-icon-skins"></button>
							<button id="spine-player-button-settings" class="spine-player-button spine-player-button-icon-settings"></button>
							<button id="spine-player-button-fullscreen" class="spine-player-button spine-player-button-icon-fullscreen"></button>
							<img id="spine-player-button-logo" class="spine-player-button-icon-spine-logo" src="data:image/svg+xml,%3Csvg%20id%3D%22Spine_Logo%22%20data-name%3D%22Spine%20Logo%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20104%2031.16%22%3E%3Cdefs%3E%3Cstyle%3E.cls-1%7Bfill%3A%23fff%3B%7D.cls-2%7Bfill%3A%23ff4000%3B%7D%3C%2Fstyle%3E%3C%2Fdefs%3E%3Ctitle%3Espine-logo-white%3C%2Ftitle%3E%3Cpath%20id%3D%22e%22%20class%3D%22cls-1%22%20d%3D%22M104%2C12.68a1.31%2C1.31%2C0%2C0%2C1-.37%2C1%2C1.28%2C1.28%2C0%2C0%2C1-.85.31H91.57a10.51%2C10.51%2C0%2C0%2C0%2C.29%2C2.55%2C4.92%2C4.92%2C0%2C0%2C0%2C1%2C2A4.27%2C4.27%2C0%2C0%2C0%2C94.5%2C19.8a6.89%2C6.89%2C0%2C0%2C0%2C2.6.44%2C10.66%2C10.66%2C0%2C0%2C0%2C2.17-.2%2C12.81%2C12.81%2C0%2C0%2C0%2C1.64-.44q.69-.25%2C1.14-.44a1.87%2C1.87%2C0%2C0%2C1%2C.68-.2A.44.44%2C0%2C0%2C1%2C103%2C19a.43.43%2C0%2C0%2C1%2C.16.2%2C1.38%2C1.38%2C0%2C0%2C1%2C.09.37%2C4.89%2C4.89%2C0%2C0%2C1%2C0%2C.58%2C4.14%2C4.14%2C0%2C0%2C1%2C0%2C.43v.32a.83.83%2C0%2C0%2C1-.09.26%2C1.1%2C1.1%2C0%2C0%2C1-.17.22%2C2.77%2C2.77%2C0%2C0%2C1-.61.34%2C8.94%2C8.94%2C0%2C0%2C1-1.32.46%2C18.54%2C18.54%2C0%2C0%2C1-1.88.41%2C13.78%2C13.78%2C0%2C0%2C1-2.28.18%2C10.55%2C10.55%2C0%2C0%2C1-3.68-.59%2C6.82%2C6.82%2C0%2C0%2C1-2.66-1.74%2C7.44%2C7.44%2C0%2C0%2C1-1.63-2.89%2C13.48%2C13.48%2C0%2C0%2C1-.55-4%2C12.76%2C12.76%2C0%2C0%2C1%2C.57-3.94%2C8.35%2C8.35%2C0%2C0%2C1%2C1.64-3%2C7.15%2C7.15%2C0%2C0%2C1%2C2.58-1.87%2C8.47%2C8.47%2C0%2C0%2C1%2C3.39-.65%2C8.19%2C8.19%2C0%2C0%2C1%2C3.41.64%2C6.46%2C6.46%2C0%2C0%2C1%2C2.32%2C1.73A7%2C7%2C0%2C0%2C1%2C103.59%2C9a11.17%2C11.17%2C0%2C0%2C1%2C.43%2C3.13Zm-3.14-.93a5.69%2C5.69%2C0%2C0%2C0-1.09-3.86%2C4.17%2C4.17%2C0%2C0%2C0-3.42-1.4%2C4.52%2C4.52%2C0%2C0%2C0-2%2C.44%2C4.41%2C4.41%2C0%2C0%2C0-1.47%2C1.15A5.29%2C5.29%2C0%2C0%2C0%2C92%2C9.75a7%2C7%2C0%2C0%2C0-.36%2C2Z%22%2F%3E%3Cpath%20id%3D%22n%22%20class%3D%22cls-1%22%20d%3D%22M80.68%2C21.94a.42.42%2C0%2C0%2C1-.08.26.59.59%2C0%2C0%2C1-.25.18%2C1.74%2C1.74%2C0%2C0%2C1-.47.11%2C6.31%2C6.31%2C0%2C0%2C1-.76%2C0%2C6.5%2C6.5%2C0%2C0%2C1-.78%2C0%2C1.74%2C1.74%2C0%2C0%2C1-.47-.11.59.59%2C0%2C0%2C1-.25-.18.42.42%2C0%2C0%2C1-.08-.26V12a9.8%2C9.8%2C0%2C0%2C0-.23-2.35%2C4.86%2C4.86%2C0%2C0%2C0-.66-1.53%2C2.88%2C2.88%2C0%2C0%2C0-1.13-1%2C3.57%2C3.57%2C0%2C0%2C0-1.6-.34%2C4%2C4%2C0%2C0%2C0-2.35.83A12.71%2C12.71%2C0%2C0%2C0%2C69.11%2C10v11.9a.42.42%2C0%2C0%2C1-.08.26.59.59%2C0%2C0%2C1-.25.18%2C1.74%2C1.74%2C0%2C0%2C1-.47.11%2C6.51%2C6.51%2C0%2C0%2C1-.78%2C0%2C6.31%2C6.31%2C0%2C0%2C1-.76%2C0%2C1.88%2C1.88%2C0%2C0%2C1-.48-.11.52.52%2C0%2C0%2C1-.25-.18.46.46%2C0%2C0%2C1-.07-.26v-17A.53.53%2C0%2C0%2C1%2C66%2C4.69a.5.5%2C0%2C0%2C1%2C.23-.19%2C1.28%2C1.28%2C0%2C0%2C1%2C.44-.11%2C8.53%2C8.53%2C0%2C0%2C1%2C1.39%2C0%2C1.12%2C1.12%2C0%2C0%2C1%2C.43.11.6.6%2C0%2C0%2C1%2C.22.19.47.47%2C0%2C0%2C1%2C.07.26V7.2a10.46%2C10.46%2C0%2C0%2C1%2C2.87-2.36%2C6.17%2C6.17%2C0%2C0%2C1%2C2.88-.75%2C6.41%2C6.41%2C0%2C0%2C1%2C2.87.58%2C5.16%2C5.16%2C0%2C0%2C1%2C1.88%2C1.54%2C6.15%2C6.15%2C0%2C0%2C1%2C1%2C2.26%2C13.46%2C13.46%2C0%2C0%2C1%2C.31%2C3.11Z%22%2F%3E%3Cg%20id%3D%22i%22%3E%3Cpath%20class%3D%22cls-2%22%20d%3D%22M43.35%2C2.86c.09%2C2.6%2C1.89%2C4%2C5.48%2C4.61%2C3%2C.48%2C5.79.24%2C6.69-2.37%2C1.75-5.09-2.4-3.82-6-4.39S43.21-1.32%2C43.35%2C2.86Z%22%2F%3E%3Cpath%20class%3D%22cls-2%22%20d%3D%22M44.43%2C13.55c.33%2C1.94%2C2.14%2C3.06%2C4.91%2C3s4.84-1.16%2C5.13-3.25c.53-3.88-2.53-2.38-5.3-2.3S43.77%2C9.74%2C44.43%2C13.55Z%22%2F%3E%3Cpath%20class%3D%22cls-2%22%20d%3D%22M48%2C22.44c.55%2C1.45%2C2.06%2C2.06%2C4.1%2C1.63s3.45-1.11%2C3.33-2.76c-.21-3.06-2.22-2.1-4.26-1.66S47%2C19.6%2C48%2C22.44Z%22%2F%3E%3Cpath%20class%3D%22cls-2%22%20d%3D%22M49.78%2C29.22c.16%2C1.22%2C1.22%2C2%2C2.88%2C1.93s2.92-.67%2C3.13-2c.4-2.43-1.46-1.53-3.12-1.51S49.5%2C26.82%2C49.78%2C29.22Z%22%2F%3E%3C%2Fg%3E%3Cpath%20id%3D%22p%22%20class%3D%22cls-1%22%20d%3D%22M35.28%2C13.16a15.33%2C15.33%2C0%2C0%2C1-.48%2C4%2C8.75%2C8.75%2C0%2C0%2C1-1.42%2C3%2C6.35%2C6.35%2C0%2C0%2C1-2.32%2C1.91%2C7.14%2C7.14%2C0%2C0%2C1-3.16.67%2C6.1%2C6.1%2C0%2C0%2C1-1.4-.15%2C5.34%2C5.34%2C0%2C0%2C1-1.26-.47A7.29%2C7.29%2C0%2C0%2C1%2C24%2C21.31q-.61-.49-1.29-1.15v8.51a.47.47%2C0%2C0%2C1-.08.26.56.56%2C0%2C0%2C1-.25.19%2C1.74%2C1.74%2C0%2C0%2C1-.47.11%2C6.47%2C6.47%2C0%2C0%2C1-.78%2C0%2C6.26%2C6.26%2C0%2C0%2C1-.76%2C0%2C1.89%2C1.89%2C0%2C0%2C1-.48-.11.49.49%2C0%2C0%2C1-.25-.19.51.51%2C0%2C0%2C1-.07-.26V4.91a.57.57%2C0%2C0%2C1%2C.06-.27.46.46%2C0%2C0%2C1%2C.23-.18%2C1.47%2C1.47%2C0%2C0%2C1%2C.44-.1%2C7.41%2C7.41%2C0%2C0%2C1%2C1.3%2C0%2C1.45%2C1.45%2C0%2C0%2C1%2C.43.1.52.52%2C0%2C0%2C1%2C.24.18.51.51%2C0%2C0%2C1%2C.07.27V7.2a18.06%2C18.06%2C0%2C0%2C1%2C1.49-1.38%2C9%2C9%2C0%2C0%2C1%2C1.45-1%2C6.82%2C6.82%2C0%2C0%2C1%2C1.49-.59%2C7.09%2C7.09%2C0%2C0%2C1%2C4.78.52%2C6%2C6%2C0%2C0%2C1%2C2.13%2C2%2C8.79%2C8.79%2C0%2C0%2C1%2C1.2%2C2.9A15.72%2C15.72%2C0%2C0%2C1%2C35.28%2C13.16ZM32%2C13.52a15.64%2C15.64%2C0%2C0%2C0-.2-2.53%2C7.32%2C7.32%2C0%2C0%2C0-.69-2.17%2C4.06%2C4.06%2C0%2C0%2C0-1.3-1.51%2C3.49%2C3.49%2C0%2C0%2C0-2-.57%2C4.1%2C4.1%2C0%2C0%2C0-1.2.18%2C4.92%2C4.92%2C0%2C0%2C0-1.2.57%2C8.54%2C8.54%2C0%2C0%2C0-1.28%2C1A15.77%2C15.77%2C0%2C0%2C0%2C22.76%2C10v6.77a13.53%2C13.53%2C0%2C0%2C0%2C2.46%2C2.4%2C4.12%2C4.12%2C0%2C0%2C0%2C2.44.83%2C3.56%2C3.56%2C0%2C0%2C0%2C2-.57A4.28%2C4.28%2C0%2C0%2C0%2C31%2C18a7.58%2C7.58%2C0%2C0%2C0%2C.77-2.12A11.43%2C11.43%2C0%2C0%2C0%2C32%2C13.52Z%22%2F%3E%3Cpath%20id%3D%22s%22%20class%3D%22cls-1%22%20d%3D%22M12%2C17.3a5.39%2C5.39%2C0%2C0%2C1-.48%2C2.33%2C4.73%2C4.73%2C0%2C0%2C1-1.37%2C1.72%2C6.19%2C6.19%2C0%2C0%2C1-2.12%2C1.06%2C9.62%2C9.62%2C0%2C0%2C1-2.71.36%2C10.38%2C10.38%2C0%2C0%2C1-3.21-.5%2C7.63%2C7.63%2C0%2C0%2C1-1.11-.45%2C3.25%2C3.25%2C0%2C0%2C1-.66-.43%2C1.09%2C1.09%2C0%2C0%2C1-.3-.53A3.59%2C3.59%2C0%2C0%2C1%2C0%2C19.93a4.06%2C4.06%2C0%2C0%2C1%2C0-.61%2C2%2C2%2C0%2C0%2C1%2C.09-.4.42.42%2C0%2C0%2C1%2C.16-.22.43.43%2C0%2C0%2C1%2C.24-.07%2C1.35%2C1.35%2C0%2C0%2C1%2C.61.26q.41.26%2C1%2C.56A9.22%2C9.22%2C0%2C0%2C0%2C3.51%2C20a6.25%2C6.25%2C0%2C0%2C0%2C1.87.26%2C5.62%2C5.62%2C0%2C0%2C0%2C1.44-.17%2C3.48%2C3.48%2C0%2C0%2C0%2C1.12-.5%2C2.23%2C2.23%2C0%2C0%2C0%2C.73-.84%2C2.68%2C2.68%2C0%2C0%2C0%2C.26-1.21%2C2%2C2%2C0%2C0%2C0-.37-1.21%2C3.55%2C3.55%2C0%2C0%2C0-1-.87A8.09%2C8.09%2C0%2C0%2C0%2C6.2%2C14.8l-1.56-.61a16%2C16%2C0%2C0%2C1-1.57-.73%2C6%2C6%2C0%2C0%2C1-1.37-1%2C4.52%2C4.52%2C0%2C0%2C1-1-1.4%2C4.69%2C4.69%2C0%2C0%2C1-.37-2A4.88%2C4.88%2C0%2C0%2C1%2C.72%2C7.19%2C4.46%2C4.46%2C0%2C0%2C1%2C1.88%2C5.58%2C5.83%2C5.83%2C0%2C0%2C1%2C3.82%2C4.47%2C8.06%2C8.06%2C0%2C0%2C1%2C6.53%2C4a8.28%2C8.28%2C0%2C0%2C1%2C1.36.11%2C9.36%2C9.36%2C0%2C0%2C1%2C1.23.28%2C5.92%2C5.92%2C0%2C0%2C1%2C.94.37%2C4.09%2C4.09%2C0%2C0%2C1%2C.59.35%2C1%2C1%2C0%2C0%2C1%2C.26.26.83.83%2C0%2C0%2C1%2C.09.26%2C1.32%2C1.32%2C0%2C0%2C0%2C.06.35%2C3.87%2C3.87%2C0%2C0%2C1%2C0%2C.51%2C4.76%2C4.76%2C0%2C0%2C1%2C0%2C.56%2C1.39%2C1.39%2C0%2C0%2C1-.09.39.5.5%2C0%2C0%2C1-.16.22.35.35%2C0%2C0%2C1-.21.07%2C1%2C1%2C0%2C0%2C1-.49-.21%2C7%2C7%2C0%2C0%2C0-.83-.44%2C9.26%2C9.26%2C0%2C0%2C0-1.2-.44A5.49%2C5.49%2C0%2C0%2C0%2C6.5%2C6.48a4.93%2C4.93%2C0%2C0%2C0-1.4.18%2C2.69%2C2.69%2C0%2C0%2C0-1%2C.51A2.16%2C2.16%2C0%2C0%2C0%2C3.51%2C8a2.43%2C2.43%2C0%2C0%2C0-.2%2C1%2C2%2C2%2C0%2C0%2C0%2C.38%2C1.24%2C3.6%2C3.6%2C0%2C0%2C0%2C1%2C.88%2C8.25%2C8.25%2C0%2C0%2C0%2C1.38.68l1.58.62q.8.32%2C1.59.72a6%2C6%2C0%2C0%2C1%2C1.39%2C1%2C4.37%2C4.37%2C0%2C0%2C1%2C1%2C1.36A4.46%2C4.46%2C0%2C0%2C1%2C12%2C17.3Z%22%2F%3E%3C%2Fsvg%3E"/>
						</div>
					</div>
				</div>
			`);
      try {
        this.config = this.validateConfig(h);
      } catch (R) {
        return this.showError(R), v;
      }
      try {
        this.canvas = a(v, "spine-player-canvas")[0];
        var c = { alpha: h.alpha };
        this.context = new s.webgl.ManagedWebGLRenderingContext(this.canvas, c), this.sceneRenderer = new s.webgl.SceneRenderer(this.canvas, this.context, !0), this.loadingScreen = new s.webgl.LoadingScreen(this.sceneRenderer);
      } catch {
        return this.showError("Sorry, your browser does not support WebGL.<br><br>Please use the latest version of Firefox, Chrome, Edge, or Safari."), v;
      }
      if (this.assetManager = new s.webgl.AssetManager(this.context), h.rawDataURIs)
        for (var y in h.rawDataURIs) {
          var M = h.rawDataURIs[y];
          this.assetManager.setRawDataURI(y, M);
        }
      h.jsonUrl ? this.assetManager.loadText(h.jsonUrl) : this.assetManager.loadBinary(h.skelUrl), this.assetManager.loadTextureAtlas(h.atlasUrl), h.backgroundImage && h.backgroundImage.url && this.assetManager.loadTexture(h.backgroundImage.url), requestAnimationFrame(function() {
        return o.drawFrame();
      }), this.playerControls = a(v, "spine-player-controls")[0];
      var g = a(v, "spine-player-timeline")[0];
      this.timelineSlider = new i(), g.appendChild(this.timelineSlider.render()), this.playButton = r(v, "spine-player-button-play-pause")[0];
      var w = r(v, "spine-player-button-speed")[0];
      this.animationButton = r(v, "spine-player-button-animation")[0], this.skinButton = r(v, "spine-player-button-skin")[0];
      var E = r(v, "spine-player-button-settings")[0], x = r(v, "spine-player-button-fullscreen")[0], S = r(v, "spine-player-button-logo")[0];
      this.playButton.onclick = function() {
        o.paused ? o.play() : o.pause();
      }, w.onclick = function() {
        o.showSpeedDialog(w);
      }, this.animationButton.onclick = function() {
        o.showAnimationsDialog(o.animationButton);
      }, this.skinButton.onclick = function() {
        o.showSkinsDialog(o.skinButton);
      }, E.onclick = function() {
        o.showSettingsDialog(E);
      };
      var m = this.canvas.clientWidth, A = this.canvas.clientHeight, I = this.canvas.style.width, T = this.canvas.style.height, O = !1;
      return x.onclick = function() {
        var R = function() {
          O = !O, O || (o.canvas.style.width = "" + m + "px", o.canvas.style.height = "" + A + "px", o.drawFrame(!1), requestAnimationFrame(function() {
            o.canvas.style.width = I, o.canvas.style.height = T;
          }));
        }, D = document;
        if (v.onfullscreenchange = R, v.onwebkitfullscreenchange = R, D.fullscreenElement || D.webkitFullscreenElement || D.mozFullScreenElement || D.msFullscreenElement)
          D.exitFullscreen ? D.exitFullscreen() : D.mozCancelFullScreen ? D.mozCancelFullScreen() : D.webkitExitFullscreen ? D.webkitExitFullscreen() : D.msExitFullscreen && D.msExitFullscreen();
        else {
          m = o.canvas.clientWidth, A = o.canvas.clientHeight, I = o.canvas.style.width, T = o.canvas.style.height;
          var B = v;
          B.requestFullscreen ? B.requestFullscreen() : B.webkitRequestFullScreen ? B.webkitRequestFullScreen() : B.mozRequestFullScreen ? B.mozRequestFullScreen() : B.msRequestFullscreen && B.msRequestFullscreen();
        }
      }, S.onclick = function() {
        window.open("http://esotericsoftware.com");
      }, window.onresize = function() {
        o.drawFrame(!1);
      }, v;
    }, u.prototype.showSpeedDialog = function(o) {
      var h = this;
      if (this.lastPopup && this.lastPopup.dom.remove(), this.lastPopup && a(this.lastPopup.dom, "spine-player-popup-title")[0].textContent == "Speed") {
        this.lastPopup = null, o.classList.remove("spine-player-button-icon-speed-selected");
        return;
      }
      var v = new e(this.dom, this.playerControls, `
				<div class="spine-player-popup-title">Speed</div>
				<hr>
				<div class="spine-player-row" style="user-select: none; align-items: center; padding: 8px;">
					<div class="spine-player-column">
						<div class="spine-player-speed-slider" style="margin-bottom: 4px;"></div>
						<div class="spine-player-row" style="justify-content: space-between;">
							<div>0.1x</div>
							<div>1x</div>
							<div>2x</div>
						</div>
					</div>
				</div>
			`), c = a(v.dom, "spine-player-speed-slider")[0], y = new i(2, 0.1, !0);
      c.appendChild(y.render()), y.setValue(this.speed / 2), y.change = function(M) {
        h.speed = M * 2;
      }, o.classList.add("spine-player-button-icon-speed-selected"), v.show(function() {
        o.classList.remove("spine-player-button-icon-speed-selected"), v.dom.remove(), h.lastPopup = null;
      }), this.lastPopup = v;
    }, u.prototype.showAnimationsDialog = function(o) {
      var h = this;
      if (this.lastPopup && this.lastPopup.dom.remove(), this.lastPopup && a(this.lastPopup.dom, "spine-player-popup-title")[0].textContent == "Animations") {
        this.lastPopup = null, o.classList.remove("spine-player-button-icon-animations-selected");
        return;
      }
      if (!(!this.skeleton || this.skeleton.data.animations.length == 0)) {
        var v = new e(this.dom, this.playerControls, `
				<div class="spine-player-popup-title">Animations</div>
				<hr>
				<ul class="spine-player-list"></ul>
			`), c = a(v.dom, "spine-player-list")[0];
        this.skeleton.data.animations.forEach(function(y) {
          if (!(h.config.animations && h.config.animations.indexOf(y.name) < 0)) {
            var M = f(`
					<li class="spine-player-list-item selectable">
						<div class="selectable-circle">
						</div>
						<div class="selectable-text">
						</div>
					</li>
				`);
            y.name == h.config.animation && M.classList.add("selected"), a(M, "selectable-text")[0].innerText = y.name, c.appendChild(M), M.onclick = function() {
              l(c.children, "selected"), M.classList.add("selected"), h.config.animation = y.name, h.playTime = 0, h.setAnimation(y.name);
            };
          }
        }), o.classList.add("spine-player-button-icon-animations-selected"), v.show(function() {
          o.classList.remove("spine-player-button-icon-animations-selected"), v.dom.remove(), h.lastPopup = null;
        }), this.lastPopup = v;
      }
    }, u.prototype.showSkinsDialog = function(o) {
      var h = this;
      if (this.lastPopup && this.lastPopup.dom.remove(), this.lastPopup && a(this.lastPopup.dom, "spine-player-popup-title")[0].textContent == "Skins") {
        this.lastPopup = null, o.classList.remove("spine-player-button-icon-skins-selected");
        return;
      }
      if (!(!this.skeleton || this.skeleton.data.animations.length == 0)) {
        var v = new e(this.dom, this.playerControls, `
				<div class="spine-player-popup-title">Skins</div>
				<hr>
				<ul class="spine-player-list"></ul>
			`), c = a(v.dom, "spine-player-list")[0];
        this.skeleton.data.skins.forEach(function(y) {
          if (!(h.config.skins && h.config.skins.indexOf(y.name) < 0)) {
            var M = f(`
					<li class="spine-player-list-item selectable">
						<div class="selectable-circle">
						</div>
						<div class="selectable-text">
						</div>
					</li>
				`);
            y.name == h.config.skin && M.classList.add("selected"), a(M, "selectable-text")[0].innerText = y.name, c.appendChild(M), M.onclick = function() {
              l(c.children, "selected"), M.classList.add("selected"), h.config.skin = y.name, h.skeleton.setSkinByName(h.config.skin), h.skeleton.setSlotsToSetupPose();
            };
          }
        }), o.classList.add("spine-player-button-icon-skins-selected"), v.show(function() {
          o.classList.remove("spine-player-button-icon-skins-selected"), v.dom.remove(), h.lastPopup = null;
        }), this.lastPopup = v;
      }
    }, u.prototype.showSettingsDialog = function(o) {
      var h = this;
      if (this.lastPopup && this.lastPopup.dom.remove(), this.lastPopup && a(this.lastPopup.dom, "spine-player-popup-title")[0].textContent == "Debug") {
        this.lastPopup = null, o.classList.remove("spine-player-button-icon-settings-selected");
        return;
      }
      if (!(!this.skeleton || this.skeleton.data.animations.length == 0)) {
        var v = new e(this.dom, this.playerControls, `
				<div class="spine-player-popup-title">Debug</div>
				<hr>
				<ul class="spine-player-list">
				</li>
			`), c = a(v.dom, "spine-player-list")[0], y = function(M, g) {
          var w = f('<li class="spine-player-list-item"></li>'), E = new d(M);
          w.appendChild(E.render()), E.setEnabled(h.config.debug[g]), E.change = function(x) {
            h.config.debug[g] = x;
          }, c.appendChild(w);
        };
        y("Bones", "bones"), y("Regions", "regions"), y("Meshes", "meshes"), y("Bounds", "bounds"), y("Paths", "paths"), y("Clipping", "clipping"), y("Points", "points"), y("Hulls", "hulls"), o.classList.add("spine-player-button-icon-settings-selected"), v.show(function() {
          o.classList.remove("spine-player-button-icon-settings-selected"), v.dom.remove(), h.lastPopup = null;
        }), this.lastPopup = v;
      }
    }, u.prototype.drawFrame = function(o) {
      var h = this;
      if (!h.disposed) {
        o === void 0 && (o = !0), o && !this.stopRequestAnimationFrame && requestAnimationFrame(function() {
          return h.drawFrame();
        });
        var v = this.context, c = v.gl, y = document, M = y.fullscreenElement || y.webkitFullscreenElement || y.mozFullScreenElement || y.msFullscreenElement, g = new s.Color().setFromString(M ? this.config.fullScreenBackgroundColor : this.config.backgroundColor);
        if (c.clearColor(g.r, g.g, g.b, g.a), c.clear(c.COLOR_BUFFER_BIT), this.loadingScreen.backgroundColor.setFromColor(g), this.loadingScreen.draw(this.assetManager.isLoadingComplete()), this.assetManager.isLoadingComplete() && this.skeleton == null && this.loadSkeleton(), this.sceneRenderer.resize(s.webgl.ResizeMode.Expand), this.loaded) {
          if (!this.paused && this.config.animation) {
            this.time.update();
            var w = this.time.delta * this.speed, E = this.animationState.getCurrent(0).animation.duration;
            for (this.playTime += w; this.playTime >= E && E != 0; )
              this.playTime -= E;
            this.playTime = Math.max(0, Math.min(this.playTime, E)), this.timelineSlider.setValue(this.playTime / E), this.animationState.update(w), this.animationState.apply(this.skeleton);
          }
          this.skeleton.updateWorldTransform();
          var x = {
            x: this.currentViewport.x - this.currentViewport.padLeft,
            y: this.currentViewport.y - this.currentViewport.padBottom,
            width: this.currentViewport.width + this.currentViewport.padLeft + this.currentViewport.padRight,
            height: this.currentViewport.height + this.currentViewport.padBottom + this.currentViewport.padTop
          }, S = (performance.now() - this.viewportTransitionStart) / 1e3 / this.config.viewport.transitionTime;
          if (this.previousViewport && S < 1) {
            var m = {
              x: this.previousViewport.x - this.previousViewport.padLeft,
              y: this.previousViewport.y - this.previousViewport.padBottom,
              width: this.previousViewport.width + this.previousViewport.padLeft + this.previousViewport.padRight,
              height: this.previousViewport.height + this.previousViewport.padBottom + this.previousViewport.padTop
            };
            x = {
              x: m.x + (x.x - m.x) * S,
              y: m.y + (x.y - m.y) * S,
              width: m.width + (x.width - m.width) * S,
              height: m.height + (x.height - m.height) * S
            };
          }
          var A = this.scale(x.width, x.height, this.canvas.width, this.canvas.height);
          if (this.sceneRenderer.camera.zoom = x.width / A.x, this.sceneRenderer.camera.position.x = x.x + x.width / 2, this.sceneRenderer.camera.position.y = x.y + x.height / 2, this.sceneRenderer.begin(), this.config.backgroundImage && this.config.backgroundImage.url) {
            var I = this.assetManager.get(this.config.backgroundImage.url);
            this.config.backgroundImage.hasOwnProperty("x") && this.config.backgroundImage.hasOwnProperty("y") && this.config.backgroundImage.hasOwnProperty("width") && this.config.backgroundImage.hasOwnProperty("height") ? this.sceneRenderer.drawTexture(I, this.config.backgroundImage.x, this.config.backgroundImage.y, this.config.backgroundImage.width, this.config.backgroundImage.height) : this.sceneRenderer.drawTexture(I, x.x, x.y, x.width, x.height);
          }
          this.sceneRenderer.drawSkeleton(this.skeleton, this.config.premultipliedAlpha), this.sceneRenderer.skeletonDebugRenderer.drawBones = this.config.debug.bones, this.sceneRenderer.skeletonDebugRenderer.drawBoundingBoxes = this.config.debug.bounds, this.sceneRenderer.skeletonDebugRenderer.drawClipping = this.config.debug.clipping, this.sceneRenderer.skeletonDebugRenderer.drawMeshHull = this.config.debug.hulls, this.sceneRenderer.skeletonDebugRenderer.drawPaths = this.config.debug.paths, this.sceneRenderer.skeletonDebugRenderer.drawRegionAttachments = this.config.debug.regions, this.sceneRenderer.skeletonDebugRenderer.drawMeshTriangles = this.config.debug.meshes, this.sceneRenderer.drawSkeletonDebug(this.skeleton, this.config.premultipliedAlpha);
          var T = this.config.controlBones, O = this.selectedBones, R = this.skeleton;
          c.lineWidth(2);
          for (var D = 0; D < T.length; D++) {
            var B = R.findBone(T[D]);
            if (B) {
              var P = O[D] !== null ? u.HOVER_COLOR_INNER : u.NON_HOVER_COLOR_INNER, C = O[D] !== null ? u.HOVER_COLOR_OUTER : u.NON_HOVER_COLOR_OUTER;
              this.sceneRenderer.circle(!0, R.x + B.worldX, R.y + B.worldY, 20, P), this.sceneRenderer.circle(!1, R.x + B.worldX, R.y + B.worldY, 20, C);
            }
          }
          c.lineWidth(1), this.config.viewport.debugRender && (this.sceneRenderer.rect(!1, this.currentViewport.x, this.currentViewport.y, this.currentViewport.width, this.currentViewport.height, s.Color.GREEN), this.sceneRenderer.rect(!1, x.x, x.y, x.width, x.height, s.Color.RED)), this.sceneRenderer.end(), this.sceneRenderer.camera.zoom = 0;
        }
      }
    }, u.prototype.scale = function(o, h, v, c) {
      var y = c / v, M = h / o, g = y > M ? v / o : c / h, w = new s.Vector2();
      return w.x = o * g, w.y = h * g, w;
    }, u.prototype.loadSkeleton = function() {
      var o = this;
      if (!this.loaded) {
        if (this.assetManager.hasErrors()) {
          this.showError("Error: assets could not be loaded.<br><br>" + p(JSON.stringify(this.assetManager.getErrors())));
          return;
        }
        var h = this.assetManager.get(this.config.atlasUrl), v;
        if (this.config.jsonUrl) {
          var c = this.assetManager.get(this.config.jsonUrl), y = new s.SkeletonJson(new s.AtlasAttachmentLoader(h));
          try {
            v = y.readSkeletonData(c);
          } catch (E) {
            this.showError("Error: could not load skeleton .json.<br><br>" + E.toString());
            return;
          }
        } else {
          var M = this.assetManager.get(this.config.skelUrl), g = new s.SkeletonBinary(new s.AtlasAttachmentLoader(h));
          try {
            v = g.readSkeletonData(M);
          } catch (E) {
            this.showError("Error: could not load skeleton .skel.<br><br>" + E.toString());
            return;
          }
        }
        this.skeleton = new s.Skeleton(v);
        var w = new s.AnimationStateData(v);
        if (w.defaultMix = this.config.defaultMix, this.animationState = new s.AnimationState(w), this.config.controlBones && this.config.controlBones.forEach(function(E) {
          v.findBone(E) || o.showError("Error: control bone '" + E + "' does not exist in skeleton.");
        }), this.config.skin || v.skins.length > 0 && (this.config.skin = v.skins[0].name), this.config.skins && this.config.skin.length > 0 && this.config.skins.forEach(function(E) {
          if (!o.skeleton.data.findSkin(E)) {
            o.showError("Error: skin '" + E + "' in selectable skin list does not exist in skeleton.");
            return;
          }
        }), this.config.skin) {
          if (!this.skeleton.data.findSkin(this.config.skin)) {
            this.showError("Error: skin '" + this.config.skin + "' does not exist in skeleton.");
            return;
          }
          this.skeleton.setSkinByName(this.config.skin), this.skeleton.setSlotsToSetupPose();
        }
        if (this.config.viewport || (this.config.viewport = {
          animations: {},
          debugRender: !1,
          transitionTime: 0.2
        }), typeof this.config.viewport.debugRender > "u" && (this.config.viewport.debugRender = !1), typeof this.config.viewport.transitionTime > "u" && (this.config.viewport.transitionTime = 0.2), this.config.viewport.animations ? Object.getOwnPropertyNames(this.config.viewport.animations).forEach(function(E) {
          if (!v.findAnimation(E)) {
            o.showError("Error: animation '" + E + "' for which a viewport was specified does not exist in skeleton.");
            return;
          }
        }) : this.config.viewport.animations = {}, this.config.animations && this.config.animations.length > 0 && (this.config.animations.forEach(function(E) {
          if (!o.skeleton.data.findAnimation(E)) {
            o.showError("Error: animation '" + E + "' in selectable animation list does not exist in skeleton.");
            return;
          }
        }), this.config.animation || (this.config.animation = this.config.animations[0])), this.config.animation || v.animations.length > 0 && (this.config.animation = v.animations[0].name), this.config.animation) {
          if (!v.findAnimation(this.config.animation)) {
            this.showError("Error: animation '" + this.config.animation + "' does not exist in skeleton.");
            return;
          }
          this.play(), this.timelineSlider.change = function(E) {
            o.pause();
            var x = o.animationState.getCurrent(0).animation.duration, S = x * E;
            o.animationState.update(S - o.playTime), o.animationState.apply(o.skeleton), o.skeleton.updateWorldTransform(), o.playTime = S;
          };
        }
        this.setupInput(), (v.skins.length == 1 || this.config.skins && this.config.skins.length == 1) && this.skinButton.classList.add("spine-player-hidden"), (v.animations.length == 1 || this.config.animations && this.config.animations.length == 1) && this.animationButton.classList.add("spine-player-hidden"), this.config.success(this), this.loaded = !0;
      }
    }, u.prototype.setupInput = function() {
      var o = this, h = this.config.controlBones, v = this.selectedBones = new Array(this.config.controlBones.length), c = this.canvas, y = new s.webgl.Input(c), M = null, g = new s.webgl.Vector3(), w = new s.webgl.Vector3(), E = new s.Vector2(), x = this.skeleton, S = this.sceneRenderer;
      y.addListener({
        down: function(O, R) {
          for (var D = 0; D < h.length; D++) {
            var B = x.findBone(h[D]);
            B && (S.camera.screenToWorld(g.set(O, R, 0), c.width, c.height), w.set(x.x + B.worldX, x.y + B.worldY, 0).distance(g) < 30 && (M = B));
          }
        },
        up: function(O, R) {
          if (M)
            M = null;
          else {
            if (!o.config.showControls)
              return;
            o.paused ? o.play() : o.pause();
          }
        },
        dragged: function(O, R) {
          M != null && (S.camera.screenToWorld(g.set(O, R, 0), c.width, c.height), M.parent !== null ? (M.parent.worldToLocal(E.set(g.x - x.x, g.y - x.y)), M.x = E.x, M.y = E.y) : (M.x = g.x - x.x, M.y = g.y - x.y));
        },
        moved: function(O, R) {
          for (var D = 0; D < h.length; D++) {
            var B = x.findBone(h[D]);
            B && (S.camera.screenToWorld(g.set(O, R, 0), c.width, c.height), w.set(x.x + B.worldX, x.y + B.worldY, 0).distance(g) < 30 ? v[D] = B : v[D] = null);
          }
        }
      });
      var m = !0, A = !1;
      document.addEventListener("mousemove", function(O) {
        O instanceof MouseEvent && I(O.clientX, O.clientY);
      }), document.addEventListener("touchmove", function(O) {
        if (O instanceof TouchEvent) {
          var R = O.changedTouches;
          if (R.length > 0) {
            var D = R[0];
            I(D.clientX, D.clientY);
          }
        }
      });
      var I = function(O, R) {
        if (o.config.showControls) {
          var D = a(o.dom, "spine-player-popup");
          m = T(O, R, o.playerControls.getBoundingClientRect()), A = T(O, R, o.canvas.getBoundingClientRect()), clearTimeout(o.cancelId);
          var B = D.length == 0 && !m && !A && !o.paused;
          if (B ? o.playerControls.classList.add("spine-player-controls-hidden") : o.playerControls.classList.remove("spine-player-controls-hidden"), !m && D.length == 0 && !o.paused) {
            var P = function() {
              o.paused || o.playerControls.classList.add("spine-player-controls-hidden");
            };
            o.cancelId = setTimeout(P, 1e3);
          }
        }
      }, T = function(O, R, D) {
        var B = O - D.left, P = R - D.top;
        return B >= 0 && B <= D.width && P >= 0 && P <= D.height;
      };
    }, u.prototype.play = function() {
      var o = this;
      this.paused = !1;
      var h = function() {
        o.paused || o.playerControls.classList.add("spine-player-controls-hidden");
      };
      this.cancelId = setTimeout(h, 1e3), this.playButton.classList.remove("spine-player-button-icon-play"), this.playButton.classList.add("spine-player-button-icon-pause"), this.config.animation && (this.animationState.getCurrent(0) || this.setAnimation(this.config.animation));
    }, u.prototype.pause = function() {
      this.paused = !0, this.playerControls.classList.remove("spine-player-controls-hidden"), clearTimeout(this.cancelId), this.playButton.classList.remove("spine-player-button-icon-pause"), this.playButton.classList.add("spine-player-button-icon-play");
    }, u.prototype.setAnimation = function(o, h) {
      h === void 0 && (h = !0), this.previousViewport = this.currentViewport;
      var v = this.calculateAnimationViewport(o), c = {
        x: v.x,
        y: v.y,
        width: v.width,
        height: v.height,
        padLeft: "10%",
        padRight: "10%",
        padTop: "10%",
        padBottom: "10%"
      }, y = this.config.viewport;
      typeof y.x < "u" && typeof y.y < "u" && typeof y.width < "u" && typeof y.height < "u" && (c.x = y.x, c.y = y.y, c.width = y.width, c.height = y.height), typeof y.padLeft < "u" && (c.padLeft = y.padLeft), typeof y.padRight < "u" && (c.padRight = y.padRight), typeof y.padTop < "u" && (c.padTop = y.padTop), typeof y.padBottom < "u" && (c.padBottom = y.padBottom);
      var M = this.config.viewport.animations[o];
      M && (typeof M.x < "u" && typeof M.y < "u" && typeof M.width < "u" && typeof M.height < "u" && (c.x = M.x, c.y = M.y, c.width = M.width, c.height = M.height), typeof M.padLeft < "u" && (c.padLeft = M.padLeft), typeof M.padRight < "u" && (c.padRight = M.padRight), typeof M.padTop < "u" && (c.padTop = M.padTop), typeof M.padBottom < "u" && (c.padBottom = M.padBottom)), c.padLeft = this.percentageToWorldUnit(c.width, c.padLeft), c.padRight = this.percentageToWorldUnit(c.width, c.padRight), c.padBottom = this.percentageToWorldUnit(c.height, c.padBottom), c.padTop = this.percentageToWorldUnit(c.height, c.padTop), this.currentViewport = c, this.viewportTransitionStart = performance.now(), this.animationState.clearTracks(), this.skeleton.setToSetupPose(), this.animationState.setAnimation(0, o, h);
    }, u.prototype.percentageToWorldUnit = function(o, h) {
      return typeof h == "string" ? o * parseFloat(h.substr(0, h.length - 1)) / 100 : h;
    }, u.prototype.calculateAnimationViewport = function(o) {
      var h = this.skeleton.data.findAnimation(o);
      this.animationState.clearTracks(), this.skeleton.setToSetupPose(), this.animationState.setAnimationWith(0, h, !0);
      for (var v = 100, c = h.duration > 0 ? h.duration / v : 0, y = 1e8, M = -1e8, g = 1e8, w = -1e8, E = new s.Vector2(), x = new s.Vector2(), S = 0; S < v; S++)
        this.animationState.update(c), this.animationState.apply(this.skeleton), this.skeleton.updateWorldTransform(), this.skeleton.getBounds(E, x), !isNaN(E.x) && !isNaN(E.y) && !isNaN(x.x) && !isNaN(x.y) ? (y = Math.min(E.x, y), M = Math.max(E.x + x.x, M), g = Math.min(E.y, g), w = Math.max(E.y + x.y, w)) : console.log("Bounds of animation " + o + " are NaN");
      return E.x = y, E.y = g, x.x = M - y, x.y = w - g, {
        x: E.x,
        y: E.y,
        width: x.x,
        height: x.y
      };
    }, u.prototype.stopRendering = function() {
      this.stopRequestAnimationFrame = !0;
    }, u.HOVER_COLOR_INNER = new s.Color(0.478, 0, 0, 0.25), u.HOVER_COLOR_OUTER = new s.Color(1, 1, 1, 1), u.NON_HOVER_COLOR_INNER = new s.Color(0.478, 0, 0, 0.5), u.NON_HOVER_COLOR_OUTER = new s.Color(1, 0, 0, 0.8), u;
  })();
  s.SpinePlayer = t;
  function n(u, o) {
    if (u === o)
      return !0;
    var h = function(v, c) {
      for (var y = 0; y < v.children.length; y++) {
        var M = v.children[y];
        if (M === c || h(M, c))
          return !0;
      }
      return !1;
    };
    return h(u, o);
  }
  function r(u, o) {
    var h = new Array(), v = function(c, y, M) {
      for (var g = 0; g < c.children.length; g++) {
        var w = c.children[g];
        w.id === y && M.push(w), v(w, y, M);
      }
    };
    return v(u, o, h), h;
  }
  function a(u, o) {
    var h = new Array(), v = function(c, y, M) {
      for (var g = 0; g < c.children.length; g++) {
        var w = c.children[g];
        w.classList.contains(y) && M.push(w), v(w, y, M);
      }
    };
    return v(u, o, h), h;
  }
  function f(u) {
    var o = document.createElement("div");
    return o.innerHTML = u, o.children[0];
  }
  function l(u, o) {
    for (var h = 0; h < u.length; h++)
      u[h].classList.remove(o);
  }
  function p(u) {
    return u ? u.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&#34;").replace(/'/g, "&#39;") : "";
  }
})(F || (F = {}));
var F;
(function(s) {
  var e = (function() {
    function d(i) {
      this.prefix = `<html>
<head>
<style>
body {
	margin: 0px;
}
</style>
</head>
<body>`.trim(), this.postfix = "</body>", this.timerId = 0, this.render(i);
    }
    return d.prototype.render = function(i) {
      var t = this, n = `
				<div class="spine-player-editor-container">
					<div class="spine-player-editor-code"></div>
					<iframe class="spine-player-editor-player"></iframe>
				</div>
			`;
      i.innerHTML = n;
      var r = i.getElementsByClassName("spine-player-editor-code")[0];
      this.player = i.getElementsByClassName("spine-player-editor-player")[0], requestAnimationFrame(function() {
        t.code = CodeMirror(r, {
          lineNumbers: !0,
          tabSize: 3,
          indentUnit: 3,
          indentWithTabs: !0,
          scrollBarStyle: "native",
          mode: "htmlmixed",
          theme: "monokai"
        }), t.code.on("change", function() {
          t.startPlayer();
        }), t.setCode(d.DEFAULT_CODE);
      });
    }, d.prototype.setPreAndPostfix = function(i, t) {
      this.prefix = i, this.postfix = t, this.startPlayer();
    }, d.prototype.setCode = function(i) {
      this.code.setValue(i), this.startPlayer();
    }, d.prototype.startPlayer = function() {
      var i = this;
      clearTimeout(this.timerId), this.timerId = setTimeout(function() {
        var t = i.code.getDoc().getValue();
        t = i.prefix + t + i.postfix, t = window.btoa(t), i.player.src = "", i.player.src = "data:text/html;base64," + t;
      }, 500);
    }, d.DEFAULT_CODE = `
<script src="https://esotericsoftware.com/files/spine-player/3.7/spine-player.js"><\/script>
<link rel="stylesheet" href="https://esotericsoftware.com/files/spine-player/3.7/spine-player.css">

<div id="player-container" style="width: 100%; height: 100vh;"></div>

<script>
new spine.SpinePlayer("player-container", {
	jsonUrl: "https://esotericsoftware.com/files/examples/spineboy/export/spineboy-pro.json",
	atlasUrl: "https://esotericsoftware.com/files/examples/spineboy/export/spineboy-pma.atlas"
});
<\/script>
		`.trim(), d;
  })();
  s.SpinePlayerEditor = e;
})(F || (F = {}));
const Qt = F, xe = "__whichWayUnpackPremultiply";
function Br() {
  const s = Qt?.webgl?.GLTexture;
  if (!s || !s.prototype || s.prototype.update.__whichWayUnpackPatched) return;
  const e = s.prototype.update;
  s.prototype.update = function(d) {
    const i = this.context && this.context.gl;
    let t = !1;
    const n = this._image;
    i && i.UNPACK_PREMULTIPLY_ALPHA_WEBGL != null && n && n[xe] && (i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), t = !0);
    try {
      return e.call(this, d);
    } finally {
      t && i && i.UNPACK_PREMULTIPLY_ALPHA_WEBGL != null && i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1);
    }
  }, s.prototype.update.__whichWayUnpackPatched = !0;
}
Br();
function ze(s) {
  if (!s || !s.assetManager) return;
  const e = !!s.config?.unpackPremultipliedAlpha, d = s.assetManager, i = d.textureLoader;
  typeof i == "function" && (i.__whichWayUnpackWrapped || (d.textureLoader = function(t) {
    try {
      t && (e ? t[xe] = !0 : delete t[xe]);
    } catch {
    }
    return i(t);
  }, d.textureLoader.__whichWayUnpackWrapped = !0));
}
function oe(s, e) {
  if (!s) return e?.parentElement ?? null;
  const d = s.node?.avatar ?? s.querySelector?.(".avatar");
  return d || (s.nodeType === 1 ? s : e?.parentElement ?? null);
}
const He = /* @__PURE__ */ new WeakMap();
let Ur = 0;
function _t(s) {
  if (!s || typeof s != "object") return null;
  let e = He.get(s);
  return e || (e = `dycSlot_${++Ur}`, He.set(s, e)), e;
}
const Ct = window.whichWaySave.dycSave, Xt = "经典形象";
let Wr = null;
class Yr {
  backgroundPath = `${K.assetURL}extension/WhichWay/dynamicSkin/background/`;
  spineCache = /* @__PURE__ */ new Map();
  eventListenersMap = /* @__PURE__ */ new WeakMap();
  /**
   * 当前正在进行的动皮拖拽会话（同一时间只允许一个）：
   * `{ player, parent, domElement }`。重复点「动皮拖拽」时先按它收尾，
   * 免得又叠一套按钮与监听（旧实现每点一次就多一个「关闭拖拽」按钮）。
   * @type {{player: any, parent: HTMLElement, domElement: HTMLElement} | null}
   */
  dragSession = null;
  get banSkin() {
    return K.config.banSkinSJZX === void 0 && (K.config.banSkinSJZX = {}), K.config.banSkinSJZX;
  }
  /**
   * 切换动皮开启与关闭
   *
   * 登录后写两处：本扩展的 `banSkinSJZX` 与千幻的 `qhly_skinset.djtoggle`（同步层负责镜像，
   * 见 `skinSync.ts` 的 `game.saveConfig` 钩子）。本函数只写自己那份，镜像交给同步层 ——
   * 这样「在千幻里点静皮」与「在本扩展里关动皮」走的是同一条落库路径，不会出现两套真值。
   * @param {String | Player} name 玩家名
   * @param {String} skinName 皮肤名
   */
  toggleDycSkin(e, d) {
    if (Ot.itemtype(e) === "player" && (e = e.name), typeof e != "string") throw new Error("参数name必须是 String 或 Player！");
    if (typeof d != "string") throw new Error("参数skinName必须是 String！");
    return b.banSkin?.[e]?.[d] ? b.banSkin[e][d] = !1 : (b.banSkin[e] || (b.banSkin[e] = {}), b.banSkin[e][d] = !0), ut.saveConfig("banSkinSJZX", b.banSkin), b.banSkin;
  }
  /**
   * 判断指定角色和皮肤的动态皮肤是否启用
   * @param {String | Player} name 玩家名
   * @param {String} skinName 皮肤名
   * @returns {boolean}
   */
  isEnabledSkin(e, d) {
    return Ot.itemtype(e) === "player" && (e = e.name), !this.banSkin?.[e]?.[d];
  }
  /**
   * 获取指定角色和皮肤的动态皮肤数据
   * @param {string} charName - 角色名称
   * @param {string} skinName - 皮肤名称
   * @param {boolean} [noGetAll=false] - 当charName或skinName未定义时，是否返回所有资产数据
   * @returns {Object|undefined} 找到的皮肤数据对象，未找到时返回undefined
   */
  getSkinData(e, d, i) {
    let t = Ct.assets;
    if (e === void 0 || d === void 0) return i ? t : void 0;
    for (let n in t)
      if (e === n) {
        for (let r in t[n])
          if (r === d)
            return t[n][r];
      }
    it.isDeveloperMode() && console.warn(`[WhichWaySpineWork]未找到角色 ${e} 的皮肤 ${d} !`);
  }
  getUrl(e, d, i, t) {
    const n = {
      j: "json",
      a: "atlas",
      s: "skel"
    };
    return t.length === 1 && n[t] && (t = n[t]), `${K.assetURL}extension/WhichWay/dynamicSkin/illust/${e}/${d}/${i}.${t}`;
  }
  dispose(e) {
    if (e.disposed) return;
    e.disposed = !0, b.dragSession?.player === e && b.stopDraggingDyc(e);
    let d = this.spineCache, i = d.get(e.config.dynamicName);
    if (i) {
      for (let n in i) {
        let r = i[n];
        if (!r || typeof r != "object") continue;
        let a = !1;
        for (let l in r)
          l === "from" || l === "host" || r[l] === e && (delete r[l], a = !0);
        if (a) {
          const l = r.from, p = r.host || l;
          l && typeof l == "object" && l.dycSJZX === e && delete l.dycSJZX, p && typeof p == "object" && (p.dycSJZX === e && delete p.dycSJZX, p.dataset && e.config.dynamicName && delete p.dataset[`removeAdded_${e.config.dynamicName}`]);
        }
        let f = !1;
        for (let l in r)
          l === "from" || l === "host" || (f = !0);
        f || delete i[n];
      }
      Object.keys(i).length === 0 && d.delete(e.config.dynamicName);
    }
    window.removeEventListener("resize", e.drawFrame);
    const t = e.parent;
    if (e.stopRendering(), e.cancelId && clearTimeout(e.cancelId), e.timer && (clearTimeout(e.timer), e.timer = null), e.animationState) {
      e.animationState.clearTracks(), e.animationState.clearListeners();
      let n = e.animationState.getCurrent(0);
      n && (e.animationState.disposeNext(n), e.animationState.setEmptyAnimation(0, 0)), e.animationState = null;
    }
    e.skeleton && (e.skeleton = null), e.skeletonData && (e.skeletonData = null), e.sceneRenderer && (e.sceneRenderer.dispose(), e.sceneRenderer = null), e.assetManager && e.assetManager.dispose(), e.context && e.context.gl && (e.context.gl.getExtension("WEBGL_lose_context")?.loseContext(), e.context = null), t?.__whichWayResizeObserver?.disconnect?.(), t && t.remove();
  }
  /**
   * 拆掉某张动皮的**所有**实例（同一 `dynamicName` 的所有槽位、所有动作层）。
   *
   * 「关闭动皮」是全局语义：同一角色同一皮肤不该在某一处还能动。`updateDyc` 的清理循环按
   * `cacheKey === dynamicName` 跳过了当前皮肤自己那一桶（那是为了复用），所以关动皮时若只
   * 依赖那圈循环，同名槽位里已经挂出去的实例（玩家头像、武将卡面…）会残留。
   *
   * @param {string} dynamicName `${角色}_${皮肤}`
   * @returns {number} 实际拆掉的实例数
   */
  disposeDyc(e) {
    const d = this.spineCache.get(e);
    if (!d) return 0;
    const i = [];
    for (const n in d) {
      const r = d[n];
      if (!(!r || typeof r != "object"))
        for (const a in r) {
          if (a === "from" || a === "host") continue;
          const f = r[a];
          !f || f instanceof HTMLElement || f.disposed || i.push(f);
        }
    }
    for (const n of i)
      try {
        this.dispose(n);
      } catch (r) {
        console.error("[WhichWay] 关闭动皮失败", r);
      }
    const t = this.spineCache.get(e);
    if (t) {
      let n = !1;
      for (const r in t) {
        const a = t[r];
        if (!(!a || typeof a != "object"))
          for (const f in a) {
            if (f === "from" || f === "host") continue;
            const l = a[f];
            l && !l.disposed && (n = !0);
          }
      }
      n || this.spineCache.delete(e);
    }
    return i.length;
  }
  loadDyc(e, d, i, t) {
    let n = Ct.assets, r = `${e}_${d}`;
    if (this.banSkin?.[e]?.[d] === !0) return;
    Ct.startFit = {
      dycLoaded: !1,
      decadeUIFit: !1,
      parent: i,
      container: void 0
    };
    let a = new Proxy(Ct.startFit, {
      set(l, p, u, o) {
        return l[p] = u, l.dycLoaded && l.decadeUIFit && (it.isDeveloperMode() && console.log("【驶舰之向】:已调整动态皮肤：", l.container), f(l.container, oe(l.parent, l.container)), delete Ct.startFit), !0;
      }
    });
    if (n[e] && n[e][d]) {
      let l = n[e][d], p, u, o = this.backgroundPath + l.background.split("/").pop();
      const h = Gt.create.div(".sjzxDycWrapper", i);
      h.id = "sjzxDycWrapper-animation", h.hide(), Ct.startFit.container = h;
      const v = Gt.create.div(".bg", h);
      v.style.backgroundImage = `url("${o}")`, l.name && (l.json ? p = this.getUrl(e, d, l.name.split("/").pop(), "j") : p = this.getUrl(e, d, l.name.split("/").pop(), "s"), u = this.getUrl(e, d, l.name.split("/").pop(), "a")), t || (t = {
        dynamicName: r,
        skelUrl: p,
        //@ts-ignore
        jsonUrl: p.endsWith(".json") ? p : void 0,
        atlasUrl: u,
        showControls: !1,
        animations: Array.isArray(l.action) ? l.action : [l.action],
        weighting: Array.isArray(l.weighting) ? l.weighting : [l.weighting],
        alpha: !0,
        backgroundColor: "#00000000",
        debug: {
          bones: !1,
          regions: !1,
          meshes: !1,
          boundingBoxes: !1,
          paths: !1,
          skins: !1,
          attachments: !1,
          hulls: !1
        },
        showLoading: !1,
        premultipliedAlpha: l.alpha || !1,
        unpackPremultipliedAlpha: !!l.unpackPremultipliedAlpha,
        preserveDrawingBuffer: !0,
        viewport: {
          x: 0,
          y: 0,
          width: i.clientWidth,
          height: i.clientHeight,
          padLeft: 0,
          padRight: 0,
          padTop: 0,
          padBottom: 0
        },
        originalOptions: l,
        container: i,
        error: function(S) {
          console.error(S);
        },
        success: function(S) {
          try {
            b.playRandomAnimation(S.skeleton, S.animationState, S.config.weighting, !1, S.config.animations);
          } catch (m) {
            console.error("[WhichWay] 播放动皮动画失败", m);
          }
          try {
            b.setSkeletonPosition(S, S.config.originalOptions);
          } catch (m) {
            console.error("[WhichWay] 动皮定位失败", m);
          }
          a.dycLoaded = !0, h.show();
        }
      });
      const c = new Qt.SpinePlayer(h, t);
      ze(c), h.__whichWaySpinePlayer = c;
      const y = oe(i, h), M = _t(y) ?? _t(i);
      let g = b.spineCache;
      g.get(r) || g.set(r, {});
      let w = g.get(r);
      w[M] || (w[M] = {}), w[M].default = c, w[M].from = i, w[M].host = y ?? i, i.dycSJZX = c, y && y !== i && (y.dycSJZX = c);
      const E = y ?? i, x = `removeAdded_${r}`;
      if (E?.dataset && typeof E.onRemoved == "function" && E.dataset[x] !== "true" && (E.dataset[x] = "true", E.onRemoved(() => {
        const m = g.get(r)?.[M];
        if (m)
          for (const A in m)
            A === "from" || A === "host" || Ot.is.object(m[A]) && b.dispose(m[A]);
        g.get(r) && delete g.get(r)[M], g.get(r) && Object.keys(g.get(r)).length === 0 && g.delete(r);
      })), Ot.itemtype(i) === "player" && (i.node.avatar.appendChild(h), i.node.avatar.style.overflow = "hidden", setTimeout(() => {
        a.decadeUIFit = !0;
      }, 1e3)), y && h.parentElement !== y && y.appendChild(h), h.__whichWayFitTarget = i, h.__whichWayFitHost = y, y && (f(h, y), [600, 1500].forEach((S) => {
        setTimeout(() => {
          const m = h.__whichWayFitHost;
          h.isConnected && m?.isConnected && f(h, m);
        }, S);
      }), typeof ResizeObserver < "u")) {
        const S = new ResizeObserver(() => {
          const m = h.__whichWayFitHost;
          m?.isConnected && f(h, m);
        });
        S.observe(y), h.__whichWayResizeObserver = S;
      }
      return c;
    } else console.error(`no skin data ${e} ${d}`);
    function f(l, p) {
      if (!l?.isConnected || !p?.isConnected) return;
      const u = p.clientWidth, o = p.clientHeight;
      if (!u || !o) return;
      const h = `${u}x${o}`;
      if (l.dataset.dycFitSize !== h) {
        l.dataset.dycFitSize = h, getComputedStyle(p).position === "static" && (p.style.position = "relative");
        const y = l.style.transition;
        l.style.transition = "none", l.style.width = `${u}px`, l.style.height = `${o}px`, l.style.zoom = "", l.style.left = "0", l.style.top = "0", l.offsetWidth, l.style.transition = y;
        const M = l.__whichWaySpinePlayer, g = M?.canvas;
        g?.style && (g.style.width = "100%", g.style.height = "100%"), M && b.enableSupersampling(M), M?.skeleton && b.setSkeletonPosition(M, M.config.originalOptions);
      }
      const v = l.getBoundingClientRect(), c = Math.abs(v.width - u) < 1 && Math.abs(v.height - o) < 1;
      if (it.isDeveloperMode()) {
        const y = l.__whichWaySpinePlayer?.canvas;
        console.log(
          `[whichWayDyc] fit host=${p.className || p.tagName} ${u}x${o} -> container ${Math.round(v.width)}x${Math.round(v.height)}` + (y ? `, buffer ${y.width}x${y.height}` : "") + (c ? "" : " (retry)")
        );
      }
      if (c)
        l.__whichWayFitTries = 0;
      else {
        const y = (l.__whichWayFitTries || 0) + 1;
        l.__whichWayFitTries = y, y <= 3 && requestAnimationFrame(() => {
          const M = l.__whichWayFitHost;
          l.isConnected && M?.isConnected && f(l, M);
        });
      }
    }
  }
  /**
   * 播放完当前动画后，随机播放另一个动画
   *
   * ⚠️ **必须在配置的动画列表里选**，不能拿 `skeleton.data.animations` 全量随机。
   * 全量随机会让配置文件里的 `action` 完全失效：
   * - `plot_keluxiermrfz` 配了 `action: ["Introduce"]`，但骨骼里还有 `Idle`，
   *   于是实际播的是 `Idle`（控制台 `current anim: Idle` 可以证实），配置形同虚设；
   * - 反过来，配置里写了骨骼中**不存在**的动画（旧版 `["Idle", "Special", "Interact"]`）时，
   *   全量随机反倒「碰巧能用」，掩盖了配置错误，只在 spine-player 的校验里留一条 error。
   *
   * 现在的规则：
   * - 传了 `actions`（配置的 `action` 列表）⇒ **只**在它里面选，且先按骨骼实际存在的动画过滤，
   *   防止配置写错时 `setAnimation` 拿到不存在的名字（那条路径不会抛错，只会静默不播）；
   * - 没传 `actions` ⇒ 退回全量动画（兼容旧调用）；
   * - `weighting` 与最终候选列表**逐项对齐**：长度不符就全部记 1，而不是把错位的权重套上去。
   *
   * @param {*} skeleton - Spine 骨骼实例
   * @param {*} animationState - AnimationState 实例
   * @param {number[]} weighting - 权重（与 `actions` 一一对应）
   * @param {boolean} [loop=false] - 是否循环播放
   * @param {string[]} [actions] - 允许播放的动画名（= 动皮配置里的 `action`）
   */
  playRandomAnimation(e, d, i, t = !1, n) {
    d.addListener({
      complete: () => {
        r(e, d, i, t, n);
      }
    }), r(e, d, i, t, n);
    function r(a, f, l, p = !1, u) {
      const o = a.data.animations.map((x) => x.name);
      let h = [], v = [];
      const c = Array.isArray(u) ? u : null, y = (x) => {
        const S = Number(x);
        return Number.isFinite(S) && S > 0 ? S : 1;
      };
      if (c && c.length > 0)
        for (let x = 0; x < c.length; x++) {
          const S = c[x];
          o.includes(S) && (h.push(S), v.push(y(Array.isArray(l) ? l[x] : 1)));
        }
      if (h.length === 0 && (h = o, v = Array.isArray(l) && l.length === h.length ? l.map(y) : h.map(() => 1)), h.length === 0) {
        f.setEmptyAnimation(0, 0);
        return;
      }
      let M;
      try {
        M = it.scaleToIntegerRatio(v);
      } catch {
        M = v.map(() => 1);
      }
      let g = [];
      for (let x = 0; x < h.length; x++) {
        let S = M[x], m = h[x];
        g.push(...new Array(S).fill(m));
      }
      const w = g.randomGet();
      h.length === 1 ? f.setAnimation(0, w, !0) : f.setAnimation(0, w, p);
      const E = f.getCurrent(0);
      (!E || !E.animation) && f.setEmptyAnimation(0, 0);
    }
  }
  /**
   * 取动皮容器的目标尺寸（= 父元素的真实尺寸，也是动皮配置里 x/y/scale 的基准空间）。
   *
   * 优先用 `fit()` 记录下来的尺寸 —— 容器的 `clientWidth` 在画布超采样等场景下不一定可信；
   * 还没有记录时（容器刚创建、尚未 fit）退回 `clientWidth` / 设计基准 120x180。
   *
   * @param {HTMLElement} container 动皮容器
   * @returns {[number, number]} 宽高
   */
  getDycFitSize(e) {
    const [d, i] = (e?.dataset?.dycFitSize || "").split("x").map(Number);
    return d > 0 && i > 0 ? [d, i] : [e?.clientWidth || 120, e?.clientHeight || 180];
  }
  /**
   * 给动皮开启超采样（画布缓冲放大），像素更多、观感不变。
   *
   * 两个关键点（都由 lib/spine-player.js 的行为决定）：
   * 1. `SceneRenderer.resize()` 每次都会 `canvas.width = canvas.clientWidth` 重置缓冲，
   *    而渲染循环**每帧**都会调用 `resize(ResizeMode.Expand)` ⇒ 缓冲必须在 resize 里放大，
   *    在外面写一次会被下一帧覆盖；
   * 2. `SpinePlayer.draw()` 用 `zoom = 视口宽 / scale(视口, 缓冲)` 设相机，缓冲放大 k 倍
   *    会让 zoom 变成 1/k（画面被放大裁切）⇒ 在 `begin()`（相机 update 之前）把 zoom 乘回 k，
   *    画面几何就与不放大时**完全一致**，区别只有缓冲像素更多 ⇒ 更清晰。
   *
   * @param {any} player SpinePlayer
   */
  enableSupersampling(e) {
    const d = e?.sceneRenderer;
    if (!d) return;
    if (d.__whichWaySupersampled) {
      d.resize(Qt.webgl?.ResizeMode?.Expand ?? 1);
      return;
    }
    d.__whichWaySupersampled = !0;
    const i = d.resize, t = d.begin;
    d.resize = function(n) {
      i.call(this, n);
      const r = this.canvas, a = r.clientWidth, f = r.clientHeight;
      if (!a || !f) return;
      const l = Math.min(4, Math.max(window.devicePixelRatio || 1, 360 / Math.min(a, f)));
      e.__whichWayDensity = l;
      const p = Math.round(a * l), u = Math.round(f * l);
      (r.width !== p || r.height !== u) && (r.width = p, r.height = u), this.context.gl.viewport(0, 0, r.width, r.height);
    }, d.begin = function() {
      const n = this.camera;
      n && (n.zoom *= e.__whichWayDensity || 1), t.call(this);
    }, d.resize(Qt.webgl?.ResizeMode?.Expand ?? 1);
  }
  setSkeletonPosition(e, d, i) {
    const t = e.dom.parentNode, [n, r] = b.getDycFitSize(t);
    let a = [n / 120, r / 180];
    i && (a = [1, 1]), e.skeleton.scaleX = d.scale * a[0], e.skeleton.scaleY = d.scale * a[1], e.skeleton.x = n * d.x[1] + d.x[0], e.skeleton.y = r * d.y[1] + d.y[0];
  }
  playAction(e, d, i = 3e3) {
    let t = e.parent.parentNode, n = e.config.dynamicName, r = _t(oe(t, null)) ?? _t(t), a = b.spineCache;
    a.get(n)?.[r]?.[d]?.timer && clearTimeout(a.get(n)[r][d].timer), ["chuchang", "gongji", "teshu", "default"].includes(d) || console.warn(`${d}不是合法的动作！`);
    let l = e.config.originalOptions[d];
    if (!l) {
      console.warn(`${d}没有对应的动作配置！`), et.showToast(`${d}没有对应的动作配置！`);
      return;
    }
    e.dom.style.display = "none";
    let p = e.config, u = e.dom.parentNode;
    u.style.zIndex = 100, a.get(n) || a.set(n, {});
    const o = a.get(n);
    if (o[r] || (o[r] = {}), o[r][d])
      o[r][d].parent.style.display = "";
    else {
      let h = Gt.create.div(".sjzxDycOutWrapper", u);
      h.classList.add(`${d}`);
      const v = h.getBoundingClientRect();
      h.style.display = "none";
      const c = new Qt.SpinePlayer(h, {
        skelUrl: p.skelUrl,
        jsonUrl: p.jsonUrl,
        atlasUrl: p.atlasUrl,
        showControls: !1,
        animations: Array.isArray(l.action) ? l.action : [l.action],
        alpha: !0,
        backgroundColor: "#00000000",
        debug: {
          bones: !1,
          regions: !1,
          meshes: !1,
          boundingBoxes: !1,
          paths: !1,
          skins: !1,
          attachments: !1,
          hulls: !1
        },
        showLoading: !1,
        premultipliedAlpha: l.alpha || !1,
        unpackPremultipliedAlpha: !!(p.originalOptions && p.originalOptions.unpackPremultipliedAlpha),
        preserveDrawingBuffer: !0,
        viewport: {
          x: 0,
          y: 0,
          width: v.width,
          height: v.height,
          padLeft: 0,
          padRight: 0,
          padTop: 0,
          padBottom: 0
        },
        originalOptions: l,
        error: function(y) {
          console.error("spine animation load error", y);
        },
        success: function(y) {
          const M = (S) => parseFloat(S.match(/-?\d*\.?\d+/)?.[0] || "0");
          let g = y.parent.parentNode.parentNode, w = y.config.originalOptions, E = getComputedStyle(document.body), x = getComputedStyle(g);
          y.skeleton.x = M(E.width) - M(x.right) - M(x.width) / 2, y.skeleton.y = M(x.bottom), y.skeleton.scaleX = w.scale, y.skeleton.scaleY = w.scale, y.speed = l.speed || 1, y.dom.parentNode.style.display = "";
        }
      });
      ze(c), b.enableSupersampling(c), o[r][d] = c;
    }
    i && (o[r][d].timer = setTimeout(() => {
      let h = o[r][d].parent;
      e.dom.style.display = "", h.style.display = "none", u.style.zIndex = "";
    }, i));
  }
  /**
   * 某个动皮是否**本身就是一个完整的皮肤**（而不是挂在另一个皮肤上的附加形态）。
   *
   * 动皮里有一类「同名的另一种形态」：`时遗2`、`于万千宇宙之中2`、`远行前的野餐`、`悠悠假日`…
   * 它们只是同一个皮肤的另一套动作数据，本身没有对应的静皮。把它们当成独立皮肤交给千幻，
   * 千幻就会按「静皮名 = 皮肤名」硬算路径，从而多出两个同名/空图的卡片（见 `getDynamicSkinEntries`）。
   *
   * 判据：与它**同一次选择**的那套静皮是否就在同一个皮肤目录里 ——
   * 名字完全一致，或者是「皮肤名 + 数字」（`时遗` → `时遗2`）。不靠写死的列表，新增干员自动适用。
   * @param {string} charName
   * @param {string} skinName
   * @returns {boolean}
   */
  isStandaloneDynamicSkin(e, d) {
    if (!d) return !1;
    const i = ht.getCharacterSkin(e) || {};
    if (i[d]) return !0;
    const t = d.replace(/\d+$/, "");
    return t !== d && t.length > 0 && i[t] !== void 0;
  }
  /**
   * 该皮肤对应的**静皮**文件名（带扩展名）。
   *
   * 静皮目录里的文件名不一定等于皮肤名（`夏卉 FA075.png`、`远行前的野餐.png`），
   * 而动皮数据用的是短名 ⇒ 必须查目录索引，不能拼 `{皮肤名}.png`。
   * 返回 undefined 表示「这个动皮没有对应的静皮文件」。
   * @param {string} charName
   * @param {string} skinName
   * @returns {string | undefined}
   */
  getStaticSkinFileName(e, d) {
    if (!e || !d) return;
    const i = ht.getCharacterSkin(e) || {};
    if (d === Xt) return H.getCharacterPortraitFile(e);
    let t = d;
    if (i[t]) return H.getSkinFileName(e, t);
    const n = Object.keys(i).filter((a) => a !== Xt && a.startsWith(t));
    if (n.length > 0)
      return n.sort((a, f) => a.length - f.length || (a < f ? -1 : a > f ? 1 : 0)), H.getSkinFileName(e, n[0]);
    const r = t.replace(/(?:\s|_|\d).*$/, "");
    if (r && r !== t && i[r]) return H.getSkinFileName(e, r);
  }
  /**
   * 上面那张「同名/前缀」静皮对应的**动皮数据里怎么称呼它**（返回动皮数据里的键）。
   *
   * 交给千幻的额外皮肤清单里必须带这个短名，而不是文件名（见 `getStaticSkinName`）。
   * @param {string} charName
   * @param {string} skinName 动皮名
   * @returns {string | undefined}
   */
  getStaticSkinKey(e, d) {
    if (!e || !d) return;
    const i = ht.getCharacterSkin(e) || {};
    if (d === Xt || i[d]) return d;
    const t = Object.keys(i).filter((r) => r !== Xt && r.startsWith(d));
    if (t.length > 0)
      return t.sort((r, a) => r.length - a.length || (r < a ? -1 : r > a ? 1 : 0)), t[0];
    const n = d.replace(/(?:\s|_|\d).*$/, "");
    if (n && n !== d && i[n]) return n;
  }
  /**
   * 动皮对应的静皮**在千幻里应该叫什么**（不带扩展名）。
   *
   * 千幻判断「这个动皮有没有同名静皮」用的是**去掉扩展名的名字**（`qhly_getSkinModels` 里
   * `dyskin = 动皮名 + '.jpg'` 再去比），所以额外皮肤的名字必须与动皮名一致，
   * 只是**文件**可以是别的名字（`夏卉` ↔ `夏卉 FA075.png`）。若把文件名当名字交出去，
   * 千幻仍然认为「动皮没有静皮」，又会自己补一张 `夏卉.jpg` —— 这正是「同名显示两个」的来源。
   * @param {string} charName
   * @param {string} skinName 动皮名
   * @returns {string | undefined}
   */
  getStaticSkinName(e, d) {
    const i = this.getStaticSkinKey(e, d);
    if (i)
      return i === Xt ? H.removeExt(H.getCharacterPortraitFile(e)) : i;
  }
  /**
   * **资产目录名 → 动皮名**的反查。
   *
   * 为什么需要：「皮肤切换」选动皮时写的是 `skin.skinName + '.jpg'`（`skinSwitch/js/modules/dynamic.js:507`），
   * 而本扩展的动皮条目里**没有 `skinName` 字段**（只有 `name`，那是素材目录名，如
   * `dyn_illust_char_1012_skadi2_boc4`）。千幻小窗那边回落成 `skins[name].skinName || name`
   * （`skinSwitch/js/modules/qhly-open-small.js:211`），于是传出去的可能是纯素材名。
   * 若不反查，这个值会被当成皮肤名写进 `qhly_skinset.skin` 与本体存档，拼出的图必然 404。
   *
   * @param {string} charName 干员id
   * @param {string} assetName 素材目录名（不带扩展名）
   * @returns {string | undefined} 对应的动皮名（皮肤名）；对不上时返回 undefined
   */
  getSkinNameByAssetName(e, d) {
    if (!e || !d) return;
    const i = (Ct.assets || {})[e];
    if (i) {
      for (const t in i)
        if (i[t]?.name === d) return t;
    }
  }
  /**
   * 该动皮是否**必须**有对应静皮：只有此时才可以按「静皮名 = 皮肤名」交给千幻。
   * @param {string} charName
   * @param {string} skinName
   * @returns {boolean}
   */
  hasStaticSkin(e, d) {
    return d === Xt ? !0 : this.getStaticSkinFileName(e, d) !== void 0;
  }
  /**
   * 交给千幻作为「额外皮肤」的列表：**动皮对应的那张静皮**，且每张静皮只给一次。
   *
   * 为什么必须由本扩展提供：
   * - 千幻按「皮肤名 + 扩展名」自己拼路径（`skin.standard + 武将id + "/" + 皮肤名 + ext`），
   *   而本扩展的静皮在 `illustration/skin/{id}/` 下、且文件名常常不是皮肤名（`夏卉 FA075.png`），
   *   千幻自己扫不到，于是动皮在千幻里**没有图**；
   * - 千幻会在「有动皮、但没有同名静皮」时自己补一张 `皮肤名 + '.jpg'`（`qhly_getSkinModels`），
   *   而本扩展的静皮是 png ⇒ 同一张皮肤出现「png + jpg」两个卡片。
   *
   * ⚠️ `skinName` 必须是**动皮名**（`夏卉`），不是文件名：千幻按名字判断「有没有静皮」，
   * 名字对不上它就还会补一张 jpg（于是又变成两张）。文件本身可以由千幻的 `ext` 参数换成真实扩展名，
   * 取不到再由 `qianhuan.js` 的 `getSkinExt` 兜底（`夏卉` → `夏卉 FA075.png`）。
   * @returns {{ name: string, skinName: string }[]}
   */
  getDynamicSkinEntries() {
    const e = Ct.assets || {}, d = [];
    for (const i in e) {
      if (window.whichWaySave?.hasChar?.(i) !== !0) continue;
      const t = /* @__PURE__ */ new Set();
      for (const n in e[i]) {
        if (!this.isStandaloneDynamicSkin(i, n)) continue;
        const r = this.getStaticSkinName(i, n);
        !r || t.has(r) || (t.add(r), d.push({ name: i, skinName: r }));
      }
    }
    return d;
  }
  async updateDyc(e, d, i = "default") {
    if (!b.needEnable()) return;
    let t = window.whichWaySave.skinConfig[e] || "经典形象.1145141919810", n = H.removeExt(t), r = `${e}_${n}`, a = b.spineCache;
    const f = oe(d, null), l = _t(f) ?? _t(d);
    if (a.forEach((p, u) => {
      if (u !== r)
        for (let o in p) {
          let h = p[o];
          if (!(!h || typeof h != "object") && (h.host || h.from) === (f ?? d))
            for (let v in h) {
              if (v === "from" || v === "host") continue;
              let c = h[v];
              if (!(!c || c instanceof HTMLElement) && !c.disposed)
                try {
                  b.dispose(c);
                } catch (y) {
                  console.error("[WhichWay] 停用旧动皮失败", y);
                }
            }
        }
    }), this.banSkin?.[e]?.[n] === !0 || Wr?.(e, n) === !0) {
      b.disposeDyc(r);
      return;
    }
    if (a.has(r)) {
      const p = l ? a.get(r)?.[l]?.[i] : void 0;
      if (p && !p.disposed && p.parent) {
        p.parent.style.display = "";
        return;
      }
      l && a.get(r) && delete a.get(r)[l], a.get(r) && Object.keys(a.get(r)).length === 0 && a.delete(r);
    }
    b.getSkinData(e, n) && b.loadDyc(e, n, d);
  }
  /**
   * 找出某个目标当前正挂着的**活着的**动皮实例。
   *
   * `dycSJZX` 会同时挂在 Player 与宿主元素上（`loadDyc` 两条路径合一），而不同调用方手上
   * 拿到的可能是 Player、头像元素，甚至就是实例本身；`dispose()` 会把两处标记摘掉，
   * 所以「有标记且没 disposed」就是「正在播」。
   *
   * @param {any} target Player / 头像元素 / spine 实例
   * @returns {any|undefined}
   */
  resolveDycPlayer(e) {
    if (!(!e || typeof e != "object")) {
      if (e.dom && e.skeleton) return e.disposed ? void 0 : e;
      for (const d of [e, e.node?.avatar, e.node?.avatar2]) {
        const i = d?.dycSJZX;
        if (i && !i.disposed) return i;
      }
    }
  }
  draggingDyc(e) {
    if (!b.needEnable()) return;
    if (!it.config("enableWhichWayDynamicSkin")) {
      et.showToast("请先开启动态皮肤功能");
      return;
    }
    const d = this.resolveDycPlayer(e);
    if (!d) {
      et.showToast("当前没有正在播放的动皮（该干员/皮肤没有动皮，或还没加载完）", 3e3);
      return;
    }
    if (b.dragSession && !b.dragSession.player.disposed) {
      if (b.dragSession.player === d) {
        et.showToast("动皮拖拽已经在运行（左上角「关闭拖拽」可退出）", 2500);
        return;
      }
      b.stopDraggingDyc(b.dragSession.player);
    }
    et.showToast("已开启动皮拖拽");
    const i = document.createElement("button");
    i.id = "copySketeonPostionBtnSJZX", i.textContent = "复制信息", document.body.appendChild(i), i.addEventListener("click", () => {
      let m = [];
      const A = Ct?.skeletonPostion;
      A?.x && m.push(`x:[${A.x[0] ?? 0},${A.x[1].toFixed(2)}],`), A?.y && m.push(`y:[${A.y[0] ?? 0},${A.y[1].toFixed(2)}],`), A?.scale !== void 0 && m.push(`scale:${A.scale.toFixed(2)},`), m.length > 0 ? navigator.clipboard.writeText(m.join(`
`)).then(() => {
        et.showToast("复制成功", 1500, "bottomRight", "skeletonPositionCopySJZX");
      }).catch((I) => {
        console.error("复制失败: ", I);
      }) : et.showToast("没有可复制的信息!", 1500);
    });
    const t = document.createElement("button");
    t.id = "toggleDragBtnSJZX", t.textContent = "关闭拖拽", document.body.appendChild(t), t.addEventListener("click", () => {
      t.remove(), i.remove(), b.stopDraggingDyc(d);
    });
    const n = d.parent;
    n.style.pointerEvents = "all", n.style.cursor = "move";
    const r = d.skeleton, a = d.dom;
    let f = !1, l = 0, p = 0;
    const u = 1e-3, o = 10, h = 0.01;
    let v = 0;
    const c = 200, y = (m, A) => [m, A], M = () => {
      const [m, A] = b.getDycFitSize(n), I = (O, R = 0) => Number.isFinite(O) ? O : R;
      Ct.skeletonPostion || (Ct.skeletonPostion = {});
      const T = Ct.skeletonPostion;
      return T.x = [0, m ? I(r.x / m) : 0], T.y = [0, A ? I(r.y / A) : 0], T.scale = I(m ? r.scaleX / (m / 120) : r.scaleX, 1), T;
    }, g = (m) => {
      f = !0, l = m.clientX, p = m.clientY;
    }, w = (m) => {
      if (!f) return;
      const [A, I] = y(m.clientX - l, m.clientY - p);
      r.x += A, r.y += I, l = m.clientX, p = m.clientY;
      const T = Date.now();
      if (T - v > c) {
        const O = M();
        et.showToast(
          `骨骼位置: x=[${O.x[0]},${O.x[1].toFixed(2)}], y=[${O.y[0]},${O.y[1].toFixed(2)}]`,
          !0,
          "topLeft",
          "dragging_xAndy"
        ), v = T;
      }
    }, E = () => {
      f = !1;
    }, x = (m) => {
      m.preventDefault();
      const A = m.deltaY;
      let I = r.scaleX;
      A < 0 ? I += h : I -= h, I = Math.max(u, Math.min(o, I)), r.scaleX = r.scaleY = I;
      const T = M();
      et.showToast(`当前骨骼缩放: scale=${T.scale.toFixed(2)}`, !0, "topLeft", "dragging_scale");
    }, S = (m) => {
      m.stopPropagation(), m.preventDefault();
    };
    n.addEventListener("click", S, !0), b.eventListenersMap.set(a, { onMouseDown: g, onMouseMove: w, onMouseUp: E, onWheel: x, onClickCapture: S }), b.dragSession = { player: d, parent: n, domElement: a }, a.addEventListener("mousedown", g), document.addEventListener("mousemove", w), document.addEventListener("mouseup", E), a.addEventListener("wheel", x, { passive: !1 });
  }
  stopDraggingDyc(e) {
    if (!e) return;
    const d = e.parent;
    d && (d.style.pointerEvents = "", d.style.cursor = "");
    const i = e.dom, t = i ? b.eventListenersMap.get(i) : void 0;
    if (t) {
      const { onMouseDown: n, onMouseMove: r, onMouseUp: a, onWheel: f, onClickCapture: l } = t;
      i.removeEventListener("mousedown", n), document.removeEventListener("mousemove", r), document.removeEventListener("mouseup", a), i.removeEventListener("wheel", f), l && d && d.removeEventListener("click", l, !0);
    }
    i && b.eventListenersMap.delete(i), b.dragSession?.player === e && (b.dragSession = null);
    for (const n of ["copySketeonPostionBtnSJZX", "toggleDragBtnSJZX"]) document.getElementById(n)?.remove();
    et.removeToastById("dragging_xAndy"), et.removeToastById("dragging_scale");
  }
  /**
   * 判断是否需要启用驶舰之向的动皮
   * @returns {Boolean}
   */
  needEnable() {
    switch (it.config("WhichWayDynamicSkinSwitch") || "sjzx") {
      case "sjzx":
        return it.config("enableWhichWayDynamicSkin") || it.config("enableWhichWayDynamicSkin") === void 0;
      case "piqie": {
        let d = [];
        return K.extensionPack.皮肤切换 || d.push("皮肤切换"), K.extensionPack.千幻聆音 || d.push("千幻聆音"), K.extensionPack.十周年UI || d.push("十周年UI"), d.length === 0;
      }
    }
    return !1;
  }
}
const b = new Yr();
Ne({
  name: "whichWaySpineWorker_dev",
  fn() {
    window.spineWorker = b;
  }
});
window.whichWay.register("spineWorker", b);
const _r = { class: "conf-override" }, Xr = { class: "config-container" }, jr = { class: "title-container" }, Gr = ["src"], Zr = { class: "confilct-card-container" }, zr = { class: "card-title" }, Hr = { class: "card-content" }, br = ["onClick"], qr = { class: "skin-container" }, Jr = ["src"], Qr = { class: "intro-container" }, Kr = { class: "skin-item" }, $r = { class: "from-item" }, tn = /* @__PURE__ */ nr({
  __name: "confOverride",
  setup(s) {
    const e = H.compilePath("ui:skin.png"), d = ht.confictedSkins.data, i = Tr({});
    function t() {
      Object.keys(d).forEach((o) => {
        d[o].length > 0 && (i[o] = ht.confictedSkins.selected[o] || d[o][0].skin);
      });
    }
    function n(o, h) {
      return i[o] === h;
    }
    function r(o, h) {
      i[o] = h, console.log(`已选择 ${o} 的皮肤: ${h}`);
    }
    function a() {
      ht.confictedSkins.selected = i;
      const o = document.querySelector(".conflictedSkinOverlay-whichWaySkin.whichWayOverlay");
      o && o.remove(), ht.pendingReslove.showConflictedSkin && (ht.pendingReslove.showConflictedSkin(!0), ht.pendingReslove.showConflictedSkin = null);
    }
    function f() {
      t();
    }
    t();
    const l = {
      noname: "无名杀",
      whichWay: "驶舰之向",
      qhly: "千幻聆音"
    };
    function p(o) {
      return l[o] ? l[o] : K.translate[o] ? K.translate[o] : o;
    }
    const u = {
      mounted(o) {
        const h = (v) => {
          v.preventDefault(), o.scrollLeft += v.deltaY;
        };
        o.addEventListener("wheel", h, { passive: !1 }), o._handleWheel = h;
      },
      unmounted(o) {
        const h = o._handleWheel;
        h && (o.removeEventListener("wheel", h), o._handleWheel = null);
      }
    };
    return (o, h) => (It(), Pt("div", _r, [
      pt("div", Xr, [
        pt("div", jr, [
          pt("img", { src: se(e) }, null, 8, Gr),
          h[0] || (h[0] = pt("div", { class: "title" }, "皮肤配置冲突", -1))
        ]),
        pt("div", Zr, [
          (It(!0), Pt(_e, null, Xe(se(d), (v, c) => (It(), Pt("div", {
            key: c,
            class: "confilct-card"
          }, [
            pt("div", zr, ye(p(c)), 1),
            Ir((It(), Pt("div", Hr, [
              (It(!0), Pt(_e, null, Xe(v, (y, M) => (It(), Pt("div", {
                key: `${c}-${M}`,
                class: Pr(["item-content", { selected: n(c, y.skin) }]),
                onClick: (g) => r(c, y.skin)
              }, [
                pt("div", qr, [
                  pt("img", {
                    src: se(ht).getCharacterSkin(c, y.skin)?.path
                  }, null, 8, Jr)
                ]),
                pt("div", Qr, [
                  pt("span", Kr, ye(se(H).removeExt(y.skin)), 1),
                  pt("span", $r, ye(p(y.from)), 1)
                ])
              ], 10, br))), 128))
            ])), [
              [u]
            ])
          ]))), 128))
        ])
      ]),
      pt("div", { class: "quick-container" }, [
        pt("button", {
          class: "apply-btn",
          onClick: a
        }, "应用选择"),
        pt("button", {
          class: "reset-btn",
          onClick: f
        }, "重置")
      ])
    ]));
  }
}), en = /* @__PURE__ */ ar(tn, [["__scopeId", "data-v-d878dd96"]]), rn = {
  has(s, e, d) {
    if ([s, e, d].includes(void 0)) throw new Error("参数不能为undefined");
    return Array.isArray(this.data[s]) ? this.data[s].some((i) => i.from === d && i.skin === e) : !1;
  },
  add(s, e, d) {
    if ([s, e, d].includes(void 0)) throw new Error("参数不能为undefined");
    this.has(s, e, d) || (Array.isArray(this.data[s]) || (this.data[s] = []), this.data[s].push({ skin: e, from: d }));
  },
  get(s) {
    if (s === void 0) throw new Error("参数不能为undefined");
    return this.data[s];
  },
  get size() {
    return Object.keys(this.data).length;
  },
  data: {},
  get selected() {
    return it.config("whichWay_ConfictedSkin_selectedSkins") || {};
  },
  set selected(s) {
    it.saveConfig("whichWay_ConfictedSkin_selectedSkins", s);
  }
}, nn = Object.create(rn), ve = 1.5, Ee = { x: 0, y: 0, scale: ve };
function sr(s, e, d) {
  return {
    x: d * Math.max(1, s / e),
    y: d * Math.max(1, e / s)
  };
}
function or(s, e) {
  const d = Math.abs(e.x - 1) / 2, i = Math.abs(e.y - 1) / 2;
  return {
    x: Math.min(Math.max(s.x, -d), d),
    y: Math.min(Math.max(s.y, -i), i),
    scale: s.scale
  };
}
const Kt = "经典形象", Re = "json:pos.json", an = "pos.json", hr = 1;
let Rt = {}, ke = !1;
function Zt(s, e) {
  const d = typeof s == "number" ? s : Number(s);
  return Number.isFinite(d) ? d : e;
}
function pe(s) {
  if (typeof s != "string" || s.length === 0) return;
  const e = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)$/.exec(s.trim()), d = (e?.[1] ?? e?.[2] ?? e?.[3] ?? s).trim();
  if (!d) return;
  let i = d;
  try {
    i = decodeURIComponent(d);
  } catch {
  }
  const t = i.split("/").filter((f) => f.length > 0);
  if (t.length < 2) return;
  const n = t[t.length - 1], r = t[t.length - 2], a = H.removeExt(n);
  if (Ae.isArknght(r)) return { charId: r, skin: a };
  if (Ae.isArknght(a)) return { charId: a, skin: Kt };
}
function me(s, e) {
  return ke ? { ...Ee, ...Rt[s]?.[e] } : { ...Ee };
}
function sn() {
  return Rt;
}
function si() {
  return JSON.stringify({ schema: hr, data: Rt }, null, "	");
}
function on(s) {
  const e = pe(s);
  return e ? me(e.charId, e.skin) : { ...Ee };
}
function hn(s, e, d) {
  const i = Rt[s] ??= {};
  i[e] = {
    x: Zt(d.x, 0),
    y: Zt(d.y, 0),
    scale: Zt(d.scale, ve)
  }, cr();
}
async function ln() {
  try {
    if (!await H.exsitFile(Re, "file")) {
      ke = !0;
      return;
    }
    const e = (await H.readFile(Re))?.data;
    if (e && typeof e == "object")
      for (const d in e) {
        const i = e[d];
        if (!i || typeof i != "object") continue;
        const t = {};
        for (const n in i) {
          const r = i[n];
          !r || typeof r != "object" || (t[n] = {
            x: Zt(r.x, 0),
            y: Zt(r.y, 0),
            scale: Zt(r.scale, ve)
          });
        }
        Rt[d] = t;
      }
  } catch (s) {
    console.error("[whichWayPortraitPos] 读取 pos.json 失败，本次按默认位置显示", s);
  } finally {
    ke = !0;
  }
}
let Te;
function lr() {
  H.writeFileAsJson({ schema: hr, data: Rt }, "json:", an).then(() => {
    it.isDeveloperMode() && console.log("[whichWayPortraitPos] 已写入", H.compilePath(Re), "共", Object.keys(Rt).length, "名干员");
  }).catch((s) => {
    console.error("[whichWayPortraitPos] 保存 pos.json 失败", s);
  });
}
function cr() {
  clearTimeout(Te), Te = setTimeout(lr, 300);
}
function Ue() {
  clearTimeout(Te), lr();
}
function cn() {
  return JSON.stringify(Rt);
}
function un(s) {
  try {
    Rt = JSON.parse(s);
  } catch (e) {
    console.error("[whichWayPortraitPos] 恢复备份失败", e);
  }
  cr();
}
const fn = ["src"], dn = /* @__PURE__ */ nr({
  __name: "PortraitLayers",
  props: {
    image: { default: "" },
    offsetX: { default: 0 },
    offsetY: { default: 0 },
    scale: { default: ve }
  },
  setup(s) {
    const e = s;
    function d() {
      return it.config("portraitUseCover") === !0;
    }
    const i = Me(() => {
      const c = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)$/.exec(e.image.trim()), y = (c?.[1] ?? c?.[2] ?? c?.[3] ?? "").trim();
      return !y || y === "none" || y === "undefined" ? "" : y;
    }), t = qt(), n = qt(), r = qt(!1), a = Me(() => `url("${H.compilePath("ui:background/default.png")}")`), f = qt(0), l = qt(0);
    function p() {
      const c = n.value;
      f.value = c && c.naturalWidth > 0 && c.naturalHeight > 0 ? c.naturalWidth / c.naturalHeight : 0;
    }
    function u() {
      const c = t.value;
      !c || c.clientWidth <= 0 || c.clientHeight <= 0 || (l.value = c.clientWidth / c.clientHeight);
    }
    function o(c) {
      return !(f.value > 0) || !(l.value > 0) ? { x: c, y: c } : sr(f.value, l.value, c);
    }
    const h = Me(() => {
      const c = d(), y = c ? 1 : e.scale, M = o(y), g = or({ x: c ? 0 : e.offsetX, y: c ? 0 : e.offsetY, scale: y }, M);
      return {
        width: `${M.x * 100}%`,
        height: `${M.y * 100}%`,
        left: `${50 + g.x * 100 - M.x * 50}%`,
        top: `${50 + g.y * 100 - M.y * 50}%`
      };
    });
    wr(i, async () => {
      f.value = 0, r.value = !1, await Lr(), p(), u();
    });
    let v;
    return Dr(() => {
      u(), p();
      const c = t.value;
      c && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => u()), v.observe(c));
    }), Or(() => v?.disconnect()), (c, y) => (It(), Pt("div", {
      ref_key: "wrapperEl",
      ref: t,
      class: "sjzxPortraitWrapper",
      style: je({ backgroundImage: a.value })
    }, [
      i.value && !r.value ? (It(), Pt("img", {
        key: 0,
        ref_key: "imgEl",
        ref: n,
        class: "sjzxPortraitImage",
        src: i.value,
        style: je(h.value),
        draggable: "false",
        alt: "",
        onLoad: p,
        onError: y[0] || (y[0] = (M) => r.value = !0)
      }, null, 44, fn)) : Vr("", !0)
    ], 4));
  }
}), vn = /* @__PURE__ */ ar(dn, [["__scopeId", "data-v-b0d2fa03"]]), Ie = /* @__PURE__ */ new WeakMap(), be = /* @__PURE__ */ new WeakMap(), yt = /* @__PURE__ */ new WeakSet(), pn = /* @__PURE__ */ new WeakSet(), zt = "sjzxUnseenPortrait", mn = "unseen", yn = "unseen2", ee = /* @__PURE__ */ new WeakMap();
function ur(s) {
  const e = s.parentNode, d = e instanceof HTMLElement && e.classList.contains("player") ? e : s.closest(".player");
  if (!d) return;
  const i = d;
  if (i.node && (i.node.avatar === s || i.node.avatar2 === s)) return i;
}
function Mn(s) {
  const e = ur(s);
  return e?.classList ? e.node?.avatar2 === s ? e.classList.contains(yn) : e.classList.contains(mn) : !1;
}
function Cn(s, e) {
  const d = (i) => i.trim().replace(/^url\(\s*/i, "").replace(/\s*\)$/, "").replace(/^["']|["']$/g, "");
  return d(s) === d(e);
}
function fr(s, e, d) {
  const i = s.style.backgroundImage;
  if (!i || i === "none") return !1;
  const t = !!e.url && Cn(i, e.url);
  return t || pe(i) !== void 0 ? (t ? d.shadow = i : d.shadow = void 0, yt.add(s), s.style.backgroundImage = "none", queueMicrotask(() => yt.delete(s)), !0) : !1;
}
function Vt(s) {
  if (!s) return;
  const e = mt(s);
  if (!e) return;
  const d = gn(s);
  if (!d) {
    s.classList.remove(zt);
    return;
  }
  const i = Mn(s), t = d.hidden === !0;
  if (s.classList.toggle(zt, i), i) {
    t || (d.hidden = !0, e.host.style.display = "none"), fr(s, e, d);
    return;
  }
  if (!t) return;
  d.hidden = !1, e.host.style.display = "";
  const n = d.shadow;
  d.shadow = void 0;
  const r = s.style.backgroundImage;
  n && (!r || r === "none") && (yt.add(s), s.style.backgroundImage = n, queueMicrotask(() => yt.delete(s)));
}
function gn(s) {
  const e = ur(s);
  if (!e) return;
  let d = ee.get(s);
  return d && d.player === e || (d?.observer.disconnect(), d = {
    observer: new MutationObserver(() => Vt(s)),
    player: e,
    hidden: !1
  }, d.observer.observe(e, { attributes: !0, attributeFilter: ["class"] }), ee.set(s, d)), d;
}
function Sn(s) {
  const e = ee.get(s);
  if (e && (e.observer.disconnect(), ee.delete(s), s.classList.remove(zt), e.hidden = !1, e.shadow)) {
    const d = e.shadow;
    e.shadow = void 0, yt.add(s), s.style.backgroundImage = d, queueMicrotask(() => yt.delete(s));
  }
}
const Pe = (s) => typeof s == "string" && Ae.isArknght(s), mt = (s) => {
  const e = Ie.get(s);
  return e && e.host.parentNode === s ? e : void 0;
};
function An(s) {
  return s != null && mt(s) !== void 0;
}
function dr(s) {
  const e = mt(s);
  if (e?.url)
    return pe(e.url);
}
function vr(s, e) {
  const d = mt(s);
  d && d.setImage(d.url, e);
}
function xn(s, e) {
  const d = mt(s);
  if (!d) return;
  const i = d.host.querySelector("img");
  if (!i) return;
  const t = d.host.clientWidth, n = d.host.clientHeight;
  if (!(t > 0) || !(n > 0)) return;
  const r = t / n;
  return !(i.naturalWidth > 0) || !(i.naturalHeight > 0) ? { x: e, y: e } : sr(i.naturalWidth / i.naturalHeight, r, e);
}
function we(s) {
  const e = document.createElement("div");
  return s(e), e.style.backgroundImage;
}
function ce(s) {
  const e = /^url\((?:"[^"]*"|'[^']*'|[^)]*)\)/.exec(s);
  return e ? e[0] : s;
}
const qe = (s) => `url("${H.toCssUrl(s)}")`;
function Ht(s) {
  s.classList.contains(zt) || s.style.backgroundImage !== "none" && (yt.add(s), s.style.backgroundImage = "none", queueMicrotask(() => yt.delete(s)));
}
function ue(s) {
  const e = mt(s);
  if (e) return e;
  Ht(s), s.style.backgroundSize = "cover", s.style.backgroundPositionX = "center";
  const d = document.createElement("div");
  d.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;overflow:hidden;";
  const i = {
    host: d,
    url: "",
    setImage(t, n) {
      i.url = t;
      const r = n ?? on(t);
      Ge(Fr(vn, { image: t, offsetX: r.x, offsetY: r.y, scale: r.scale }), d);
    },
    dispose() {
      Ge(null, d), d.remove(), Ie.delete(s), Sn(s);
    }
  };
  return i.setImage(""), s.prepend(d), Ie.set(s, i), Tn(s), Vt(s), i;
}
function Le(s, e, d = !1) {
  const i = ue(s), t = En(s, e, d);
  t && (i.setImage(t), Ht(s), Vt(s));
}
function En(s, e, d = !1) {
  if (d || s.classList.contains("qh-not-replace"))
    return qe(H.getCharacterPortraitPath(e));
  const i = ht.skinPathOf(e);
  return i ? qe(i) : ce(we((t) => HTMLDivElement.prototype.setBackground.call(t, e, "character")));
}
function jt(s) {
  s && (pn.add(s), pr());
}
const Rn = [
  "avatar",
  "avatar2",
  "primary-avatar",
  "deputy-avatar",
  "qh-avatar",
  "qh-shousha-big-avatar",
  "qh-image-standard",
  "qh-image-lutou",
  "qh-page-skinavatarpicture",
  "qh-page-skinavatarpicture-lutou"
];
function fe(s) {
  const e = s?.classList;
  return e ? e.contains("qh-must-replace") || e.contains("button") && e.contains("character") ? !0 : Rn.some((d) => e.contains(d)) : !1;
}
let Je = !1, Dt = 0;
function De(s) {
  const e = lib.config ?? {};
  if (!e.qhly_chooseButtonOrigin) return !1;
  const d = e.extensions;
  return !Array.isArray(d) || !d.includes("千幻聆音") || e.extension_千幻聆音_enable === !1 ? !1 : s.classList.contains("character") && s.classList.contains("button");
}
function pr() {
  if (Je) return;
  Je = !0;
  const s = HTMLDivElement.prototype, e = s.qhly_origin_setBackground || s.setBackground, d = s.setBackground;
  function i(t, n, r, a) {
    const f = r === "noskin";
    if (Dt === 0 && n === "character" && Pe(t) && fe(this)) {
      const l = f || De(this);
      Dt++;
      try {
        Le(this, t, l);
      } catch (p) {
        return console.error("[whichWaySkin] 双层立绘绘制失败，回落到引擎原流程", p), e.call(this, t, n, r, a);
      } finally {
        Dt--;
      }
      return this;
    }
    Dt === 0 && mt(this)?.dispose(), Dt++;
    try {
      return d.call(this, t, n, r, a);
    } finally {
      Dt--;
    }
  }
  s.setBackground = i, s.qhly_origin_setBackground = function(t, n, r, a) {
    if (n === "character" && Pe(t) && fe(this)) {
      const f = r === "noskin" || De(this);
      try {
        return Le(this, t, f), this;
      } catch (l) {
        console.error("[whichWaySkin] 双层立绘绘制失败，回落到引擎原流程", l);
      }
    }
    return e.call(this, t, n, r, a);
  };
}
function Qe(s) {
  return Array.isArray(s) || typeof s != "string" || s.length === 0 ? !1 : pe(s) !== void 0;
}
function kn() {
  const s = HTMLDivElement.prototype;
  if (s.__whichWayBackgroundImageGated) return;
  s.__whichWayBackgroundImageGated = !0;
  const e = s.setBackgroundImage;
  s.setBackgroundImage = function(d) {
    if (Dt > 0)
      return mt(this) ? this : e.call(this, d);
    if (Array.isArray(d)) {
      const i = d.find((t) => typeof t == "string" && t.length > 0);
      if (typeof i == "string" && fe(this) && Qe(i)) {
        const t = ce(we((n) => e.call(n, d)));
        return t ? ((mt(this) ?? ue(this)).setImage(t), Ht(this), this) : e.call(this, d);
      }
      return e.call(this, d);
    }
    if (!fe(this) || !Qe(d))
      return e.call(this, d);
    try {
      const i = ce(we((n) => e.call(n, d)));
      return i ? ((mt(this) ?? ue(this)).setImage(i), Ht(this), this) : e.call(this, d);
    } catch (i) {
      return console.error("[whichWaySkin] 同步皮肤图失败，回落到引擎原流程", i), e.call(this, d);
    }
  };
}
function Tn(s) {
  if (be.has(s) || !mt(s)) return;
  const d = new MutationObserver(() => {
    const i = mt(s);
    if (!i || yt.has(s)) return;
    if (s.classList.contains(zt)) {
      const r = ee.get(s);
      r && fr(s, i, r);
      return;
    }
    const t = s.style.backgroundImage;
    if (!t || t === "none") return;
    const n = ce(t);
    if (!n || n === i.url) {
      Ht(s);
      return;
    }
    yt.add(s);
    try {
      i.setImage(n), s.style.backgroundImage = "none";
    } finally {
      queueMicrotask(() => yt.delete(s));
    }
  });
  d.observe(s, { attributes: !0, attributeFilter: ["style"] }), be.set(s, d);
}
function he(s, e) {
  if (!(!s || typeof e != "string" || !mt(s)))
    try {
      b.updateDyc(e, s);
    } catch (d) {
      console.error("[whichWaySkin] 更新动皮失败", d);
    }
}
function In(s, e, d) {
  if (!(s instanceof HTMLDivElement) || !e) return !1;
  jt(s);
  const i = e.startsWith("url(") ? e : `url("${H.compilePath(e)}")`;
  return ue(s).setImage(i, d), Ht(s), !0;
}
function Pn() {
  const s = lib.element?.player;
  if (!s || typeof s.$fullscreenpop != "function" || s.__whichWayFullscreenPopPatched) return;
  s.__whichWayFullscreenPopPatched = !0;
  let e = 0;
  const d = [];
  Ft.appendHook("lib.element.player.$fullscreenpop", {
    before(i, t, n) {
      if (e++, e > 1) return;
      const r = wn(this, n);
      if (!r) return;
      const a = mt(r);
      !a || !a.url || r.classList.contains(zt) || (yt.add(r), r.style.backgroundImage = a.url, d.push(r));
    },
    after(i, t, n, r) {
      if (e--, e > 0) return i;
      for (; d.length > 0; ) {
        const a = d.pop();
        a && (a.style.backgroundImage = "none", queueMicrotask(() => yt.delete(a)));
      }
      return i;
    }
  });
}
function wn(s, e) {
  if (!e || !s?.node) return;
  let d;
  if (e === "vice") {
    if (!lib.character[s.name2]) return;
    d = s.node.avatar2;
  } else {
    if (!lib.character[s.name]) return;
    d = s.node.avatar;
  }
  return d instanceof HTMLDivElement ? d : void 0;
}
Be({
  name: "whichWaySkinAvatarBackground",
  fn: () => {
    pr(), kn(), Pn(), Ft.appendHook("lib.element.player.$init", {
      before() {
        jt(this.node.avatar), jt(this.node.avatar2);
      },
      after(s, e, d) {
        return he(this.node?.avatar, e), d && he(this.node?.avatar2, d), Vt(this.node?.avatar), Vt(this.node?.avatar2), s;
      }
    }), Ft.appendHook("lib.element.player.$reinit", {
      before() {
        jt(this.node.avatar), jt(this.node.avatar2);
      },
      after(s, e, d) {
        return he(this.node?.avatar, e), d && he(this.node?.avatar2, d), Vt(this.node?.avatar), Vt(this.node?.avatar2), s;
      }
    }), Ft.appendHook("ui.create.buttonPresets.character", {
      after(s) {
        const e = s?.link;
        Pe(e) && (jt(s), Le(s, e, De(s)));
      }
    });
  }
});
const Ln = 0.2, Dn = 5, On = 200;
let Et, re;
const de = /* @__PURE__ */ new Set();
function Ke(s, e, d) {
  return Math.max(e, Math.min(d, s));
}
function $e(s) {
  return s / (ut.documentZoom || 1);
}
function mr(s) {
  if (ut?.players)
    for (const e of ut.players.concat(ut.dead ?? []))
      for (const d of [e.node?.avatar, e.node?.avatar2])
        An(d) && s(d);
}
function $t(s) {
  const e = s.dycSJZX;
  return e && !e.disposed ? e : void 0;
}
function Vn(s) {
  const e = dr(s);
  if (!e || $t(s)) return;
  const d = {
    pointerEvents: s.style.pointerEvents,
    cursor: s.style.cursor,
    touchAction: s.style.touchAction
  };
  s.style.pointerEvents = "all", s.style.cursor = "move", s.style.touchAction = "none";
  const i = /* @__PURE__ */ new Map();
  let t = 0, n = 0;
  const r = () => me(e.charId, e.skin), a = `dragging_portrait_${e.charId}_${e.skin}`, f = (g) => {
    const w = xn(s, g.scale), E = w ? or(g, w) : g;
    hn(e.charId, e.skin, E), vr(s, E);
  }, l = (g = !1) => {
    const w = Date.now();
    if (!g && w - n < On) return;
    n = w;
    const E = r();
    de.add(a), et.showToast(
      `[${e.charId} · ${e.skin}] x=${E.x.toFixed(3)} y=${E.y.toFixed(3)} scale=${E.scale.toFixed(2)}`,
      !0,
      "topLeft",
      a
    );
  }, p = (g, w) => {
    const E = s.clientWidth, x = s.clientHeight;
    if (!E || !x) return;
    const S = r();
    f({ x: S.x + $e(g) / E, y: S.y + $e(w) / x, scale: S.scale });
  }, u = (g) => {
    const w = r();
    f({ x: w.x, y: w.y, scale: Ke(w.scale * g, Ln, Dn) });
  }, o = () => {
    const [g, w] = [...i.values()];
    return !g || !w ? 0 : Math.hypot(w.x - g.x, w.y - g.y);
  }, h = (g) => {
    $t(s) || (g.preventDefault(), i.set(g.pointerId, { x: g.clientX, y: g.clientY }), i.size === 2 && (t = o()), s.setPointerCapture?.(g.pointerId), s.addEventListener("pointermove", v), s.addEventListener("pointerup", c), s.addEventListener("pointercancel", c));
  }, v = (g) => {
    const w = i.get(g.pointerId);
    if (w) {
      if (i.set(g.pointerId, { x: g.clientX, y: g.clientY }), i.size >= 2) {
        const E = o();
        t > 0 && E > 0 && u(E / t), t = E, l();
        return;
      }
      p(g.clientX - w.x, g.clientY - w.y), l();
    }
  }, c = (g) => {
    i.delete(g.pointerId), s.releasePointerCapture?.(g.pointerId), s.removeEventListener("pointermove", v), s.removeEventListener("pointerup", c), s.removeEventListener("pointercancel", c), i.size < 2 && (t = 0), Ue(), l(!0);
  }, y = (g) => {
    $t(s) || (g.preventDefault(), u(Ke(Math.exp(-g.deltaY * 2e-3), 0.8, 1.25)), l(!0));
  }, M = (g) => {
    $t(s) || (g.stopPropagation(), g.preventDefault());
  };
  return s.addEventListener("pointerdown", h), s.addEventListener("wheel", y, { passive: !1 }), s.addEventListener("click", M, !0), () => {
    s.removeEventListener("pointerdown", h), s.removeEventListener("wheel", y), s.removeEventListener("click", M, !0), s.removeEventListener("pointermove", v), s.removeEventListener("pointerup", c), s.removeEventListener("pointercancel", c), i.clear(), s.style.pointerEvents = d.pointerEvents, s.style.cursor = d.cursor, s.style.touchAction = d.touchAction, et.removeToastById(a), de.delete(a);
  };
}
let Oe;
function Fn() {
  const s = document.createElement("div");
  s.id = "portraitDragBarSJZX";
  const e = document.createElement("button");
  e.textContent = "退出拖拽", e.addEventListener("click", () => yr());
  const d = document.createElement("button");
  return d.textContent = "重置本次调整", d.addEventListener("click", () => Wn()), s.append(e, d), document.body.appendChild(s), s;
}
function Nn() {
  if (Et) {
    for (const s of Et.values()) s();
    Et = void 0, re = void 0, Oe?.remove(), Oe = void 0, Ue();
    for (const s of de) et.removeToastById(s);
    de.clear(), et.removeToastById("dragging_portrait_mode"), et.removeToastById("dragging_portrait_skip_dyc");
  }
}
function Bn() {
  mr((s) => {
    const e = dr(s);
    e && vr(s, me(e.charId, e.skin));
  });
}
function Un() {
  const s = [];
  let e = 0;
  if (mr((d) => {
    if ($t(d)) {
      e++;
      return;
    }
    s.push(d);
  }), s.length === 0) {
    et.showToast(
      e ? `[驶舰之向] 场上 ${e} 个立绘都在播动皮：动皮优先，请用「动皮拖拽」调位置` : "[驶舰之向] 场上没有可拖拽的明日方舟立绘（只有本扩展绘制的干员立绘能调位置）",
      4e3
    );
    return;
  }
  re = cn(), Et = /* @__PURE__ */ new Map();
  for (const d of s) {
    const i = Vn(d);
    i && Et.set(d, i);
  }
  if (Et.size === 0) {
    Et = void 0, re = void 0, et.showToast("[驶舰之向] 场上没有可拖拽的明日方舟立绘", 4e3);
    return;
  }
  Oe = Fn(), et.showToast("[驶舰之向] 已进入皮肤拖拽：拖动改位置，滚轮/双指改大小，调整后自动保存", !0, "bottomRight", "dragging_portrait_mode"), e && et.showToast(`[驶舰之向] ${e} 个正在播动皮的立绘已跳过（动皮优先，用「动皮拖拽」调）`, 5e3, "bottomRight", "dragging_portrait_skip_dyc");
}
function yr() {
  if (Et) {
    Nn(), et.showToast("[驶舰之向] 已退出皮肤拖拽，位置已保存", 2500);
    return;
  }
  Un();
}
function Wn() {
  if (!Et || re === void 0) {
    et.showToast("[驶舰之向] 请先点「皮肤拖拽」进入拖拽模式", 2500);
    return;
  }
  un(re), Bn(), et.showToast("[驶舰之向] 已恢复到进入皮肤拖拽前的位置", 2500);
}
const wt = "经典形象", Mr = "extension_皮肤切换_dynamicSkin", We = "qhly_config";
let te = null, St = null;
function Yn(s) {
  te = s.skin, St = s.spine, St?.setDynamicDisabledProbe?.(kr);
}
let At = 0, ge = 0, Cr = !1, tr = !1;
const ct = { skin: {}, qhly: {}, djtoggle: {}, ban: {}, dyn: {} };
function Ut() {
  const s = K.config?.extensions;
  return !Array.isArray(s) || !s.includes("千幻聆音") ? !1 : K.config.extension_千幻聆音_enable !== !1;
}
function gr() {
  return Ut() ? window.skinSwitch ? "full" : "qhlyOnly" : "off";
}
function ae() {
  if (!Ut()) return !1;
  const s = K.config?.skin;
  return !!s && typeof s == "object" && !Array.isArray(s) && s[We] === "yes";
}
function Ye(s) {
  return window.whichWaySave?.hasChar?.(s) === !0;
}
function Bt(s) {
  return !!s && typeof s == "object" && !Array.isArray(s);
}
function Sr() {
  if (ae()) return null;
  const s = K.config?.skin;
  return Bt(s) ? { ...s } : {};
}
function Ar() {
  const s = K.config?.qhly_skinset?.skin;
  return Bt(s) ? { ...s } : {};
}
function xr() {
  const s = K.config?.qhly_skinset?.djtoggle;
  if (!Bt(s)) return {};
  const e = {};
  for (const d in s) e[d] = Bt(s[d]) ? { ...s[d] } : {};
  return e;
}
function Er() {
  const s = K.config?.banSkinSJZX;
  if (!Bt(s)) return {};
  const e = {};
  for (const d in s) e[d] = Bt(s[d]) ? { ...s[d] } : {};
  return e;
}
function Rr() {
  const s = K.config?.[Mr];
  return Bt(s) ? { ...s } : {};
}
function Nt(s, e) {
  K.config[s] = e, ut.saveConfig(s, e);
}
function _n(s, e) {
  !Ye(s) || !te || (e.classic ? te.syncSkin({ key: s, del: !0 }) : te.syncSkin({ key: s, value: [e.fileName, e.path] }));
}
function ne(s, e, d = "whichWay") {
  if (!(At > 0)) {
    At++;
    try {
      if (_n(s, e), Ut()) {
        const i = K.config.qhly_skinset ??= {};
        i.skin ??= {};
        const t = e.classic ? void 0 : e.fileName, n = i.skin[s];
        (t === void 0 ? n !== void 0 : n !== t) && (t === void 0 ? delete i.skin[s] : i.skin[s] = t, Nt("qhly_skinset", i));
      }
      if (!ae()) {
        const i = K.config.skin ??= {};
        if (e.classic)
          s in i && (delete i[s], Nt("skin", i));
        else {
          const t = i[s];
          (!Array.isArray(t) || t[0] !== e.fileName || t[1] !== e.path) && (i[s] = [e.fileName, e.path], Nt("skin", i));
        }
      }
      Ve(s);
    } catch (i) {
      console.error("[whichWaySkinSync] 皮肤存档同步失败", d, s, i);
    } finally {
      At--;
    }
  }
}
function Ve(s) {
  const e = (ut.players ?? []).concat(ut.dead ?? []);
  for (const d of e)
    d?.node && ((d.name1 === s || d.name === s) && (d.node.avatar?.setBackground?.(s, "character"), St?.updateDyc?.(s, d)), d.name2 === s && (d.node.avatar2?.setBackground?.(s, "character"), St?.updateDyc?.(s, d)));
}
function Se(s) {
  const e = H.getCharacterPortraitFile(s);
  return {
    skinId: wt,
    fileName: e,
    path: H.getCharacterPortraitPath(s),
    classic: !0,
    dynamicOnly: !1
  };
}
function Xn(s) {
  return typeof s == "string" ? s : Array.isArray(s) && typeof s[0] == "string" ? s[0] : "";
}
function Lt(s, e) {
  if (typeof s != "string" || s.length === 0 || s === We) return;
  const d = Xn(e);
  if (Ye(s)) {
    if (!d) return Se(s);
    const r = H.removeExt(d);
    if (r === wt || r === H.removeExt(H.getCharacterPortraitFile(s))) return Se(s);
    const a = te?.getCharacterSkin?.(s, r);
    if (a && typeof a.name == "string" && typeof a.path == "string")
      return {
        skinId: H.removeExt(a.name),
        fileName: a.name,
        path: a.path,
        classic: !1,
        dynamicOnly: !1
      };
    if (St) {
      if (St.isStandaloneDynamicSkin?.(s, r)) {
        const l = St.getStaticSkinName?.(s, r), p = l && St.getStaticSkinFileName?.(s, l);
        if (p)
          return {
            skinId: r,
            fileName: p,
            path: H.compilePath(`skin:${s}/${p}`),
            classic: !1,
            dynamicOnly: !0
          };
      }
      const f = St.getSkinNameByAssetName?.(s, r);
      if (typeof f == "string" && f.length > 0 && f !== r) return Lt(s, f);
    }
    return;
  }
  if (!d) return { skinId: wt, fileName: "", path: "", classic: !0, dynamicOnly: !1 };
  const i = H.removeExt(d);
  let n = Array.isArray(e) && typeof e[1] == "string" && e[1].length > 0 ? e[1] : "";
  if (!n) {
    const r = typeof ut.qhly_getSkinFile == "function" ? ut.qhly_getSkinFile(s, d) : void 0;
    n = typeof r == "string" && r.length > 0 ? r : `image/skin/${s}/${d}`;
  }
  return { skinId: i, fileName: d, path: n, classic: !1, dynamicOnly: /\.jpe?g$/i.test(d) };
}
function Fe(s, e) {
  const d = H.removeExt(e);
  return d === wt || d === H.removeExt(H.getCharacterPortraitFile(s)) ? wt : d;
}
function kr(s, e) {
  if (!s || !e) return !1;
  const d = [e];
  e === wt && d.push(H.removeExt(H.getCharacterPortraitFile(s)));
  const i = K.config?.qhly_skinset?.djtoggle?.[s], t = K.config?.banSkinSJZX?.[s];
  for (const n of d)
    if (i?.[n] === !0 || i?.[`${n}.jpg`] === !0 || t?.[n] === !0) return !0;
  return !1;
}
function le(s, e, d) {
  if (!(At > 0)) {
    At++;
    try {
      if (Ut()) {
        const n = K.config.qhly_skinset ??= {}, r = n.djtoggle ??= {}, a = r[s] ??= {};
        a[e] === !0 !== d && (a[e] = d, Nt("qhly_skinset", n));
      }
      const i = K.config.banSkinSJZX ??= {}, t = i[s] ??= {};
      t[e] === !0 !== d && (t[e] = d, Nt("banSkinSJZX", i));
    } finally {
      At--;
    }
  }
}
function jn(s, e, d) {
  const i = Fe(s, e);
  le(s, i, d);
  const t = (ut.players ?? []).concat(ut.dead ?? []);
  for (const n of t)
    (n?.name1 === s || n?.name === s || n?.name2 === s) && St?.updateDyc?.(s, n);
}
function er(s, e) {
  return JSON.stringify(s ?? null) === JSON.stringify(e ?? null);
}
function ie() {
  ct.skin = Sr() ?? {}, ct.qhly = Ar(), ct.djtoggle = xr(), ct.ban = Er(), ct.dyn = Rr();
}
function Gn() {
  if (!(!Cr || At > 0 || ge > 0)) {
    ge++;
    try {
      const s = Sr();
      if (s)
        for (const t of /* @__PURE__ */ new Set([...Object.keys(ct.skin), ...Object.keys(s)])) {
          if (t === We || er(ct.skin[t], s[t])) continue;
          const n = Lt(t, s[t]);
          n && ne(t, n, "noname");
        }
      const e = Ar();
      for (const t of /* @__PURE__ */ new Set([...Object.keys(ct.qhly), ...Object.keys(e)])) {
        if (er(ct.qhly[t], e[t])) continue;
        const n = Lt(t, e[t]);
        n && ne(t, n, "qhly");
      }
      const d = xr();
      for (const t of /* @__PURE__ */ new Set([...Object.keys(ct.djtoggle), ...Object.keys(d)])) {
        const n = ct.djtoggle[t] ?? {}, r = d[t] ?? {};
        for (const a of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(r)]))
          n[a] !== r[a] && jn(t, a, r[a] === !0);
      }
      const i = Er();
      for (const t of /* @__PURE__ */ new Set([...Object.keys(ct.ban), ...Object.keys(i)])) {
        const n = ct.ban[t] ?? {}, r = i[t] ?? {};
        for (const a of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(r)]))
          n[a] !== r[a] && (Ut() && le(t, Fe(t, a), r[a] === !0), Ve(t));
      }
      if (gr() === "full") {
        const t = Rr();
        for (const n of /* @__PURE__ */ new Set([...Object.keys(ct.dyn), ...Object.keys(t)])) {
          if (ct.dyn[n] === t[n]) continue;
          const r = t[n];
          if (r === "none") le(n, wt, !0);
          else if (typeof r == "string" && r.length > 0) {
            const a = Fe(n, r);
            le(n, a, !1);
          }
          Ve(n);
        }
      }
    } catch (s) {
      console.error("[whichWaySkinSync] 同步核对失败", s);
    } finally {
      ge--, ie();
    }
  }
}
function Zn(s, e) {
  return (e === "skin" || e === "qhly_skinset" || e === "banSkinSJZX" || e === Mr) && Gn(), s;
}
function zn(s) {
  if (!(At > 0)) {
    At++;
    try {
      for (const [e, d] of Object.entries(s)) {
        if (!Ye(e) || !Array.isArray(d) || typeof d[0] != "string") continue;
        const i = Lt(e, d[0]);
        if (i) {
          if (Ut()) {
            const t = K.config.qhly_skinset ??= {};
            t.skin ??= {};
            const n = i.classic ? void 0 : i.fileName, r = t.skin[e];
            (n === void 0 ? r !== void 0 : r !== n) && (n === void 0 ? delete t.skin[e] : t.skin[e] = n, Nt("qhly_skinset", t));
          }
          if (!ae() && !i.classic) {
            const t = K.config.skin ??= {}, n = t[e];
            (!Array.isArray(n) || n[0] !== i.fileName || n[1] !== i.path) && (t[e] = [i.fileName, i.path], Nt("skin", t));
          }
        }
      }
    } catch (e) {
      console.error("[whichWaySkinSync] 落库失败", e);
    } finally {
      At--, ie();
    }
  }
}
function Hn() {
  if (!Ut()) return;
  const s = (e, d) => {
    if (!e) return;
    const i = Lt(e, d);
    i && ne(e, i, "qhly");
  };
  try {
    typeof K.announce?.subscribe == "function" && K.announce.subscribe("qhlyChangeSkin", (e) => s(e?.characterName, e?.skinName));
  } catch (e) {
    console.warn("[whichWaySkinSync] 订阅 qhlyChangeSkin 失败", e);
  }
  try {
    const e = K;
    Array.isArray(e.qhly_callbackList) || (e.qhly_callbackList = []), e.qhly_callbackList.push({ onChangeSkin: s });
  } catch (e) {
    console.warn("[whichWaySkinSync] 注册 qhly_callbackList 失败", e);
  }
}
function bn() {
  if (!tr) {
    tr = !0, ie();
    try {
      Ft.appendHook("game.saveConfig", { after: Zn });
    } catch (s) {
      console.error("[whichWaySkinSync] 安装 saveConfig 钩子失败，同步层降级为手动写三处", s);
    }
    Be({ name: "whichWaySkinSync_subscribeQhly", fn: Hn }), ir({
      name: "whichWaySkinSync_ready",
      /**
       * 排在本扩展 `onInit` 队列的**最前面**（`priority` 越大越先跑），而不是最后。
       *
       * 理由：`skin/index.ts` 的 `whichWaySkinInitSkinData_init`（里面会调 `syncAllSkinConfig()`）
       * 用的也是 `onInit`，默认 `priority: 0`。同步层必须先 `ready = true`，
       * 否则那一次合并写下去的存档不会触发后续对齐 —— 启动那一次就白跑了。
       * 而 `skinData` 的扫描在 `init()` 的顶层 `await` 里早就完成了，此时 `normalize()` 已经可用。
       */
      priority: 100,
      fn: () => {
        Cr = !0, ie();
      }
    });
  }
}
Ne({
  name: "whichWaySkinSync_dev",
  fn() {
    window.whichWaySkinSync = { mode: gr, normalize: Lt, applyAll: ne, isDynamicDisabled: kr, qhlySentinelMode: ae, refreshSnapshot: ie, snapshot: ct };
  }
});
const rr = "skinCacheClearedV16";
class qn {
  /**
   * 皮肤组件初始化
   */
  async init() {
    await it.measureExecutionTime(async () => {
      await ln(), await this.autoUpdateSkinData();
    }).then(({ duration: e }) => {
      it.isDeveloperMode() && console.log(`[whichWaySkin] init skin time ${e}ms`);
    }).catch((e) => {
      console.error("[whichWaySkin] 皮肤数据初始化失败，已跳过皮肤层，其余功能继续加载", e);
    }), ir({
      name: "whichWaySkinInitSkinData_init",
      fn: async () => {
        for (const e of window.whichWaySave.allCharacters)
          this.skinData[e] ??= {
            name: e,
            skins: {}
          }, H.characterPortraitExt[e] && (this.skinData[e].skins = {
            经典形象: {
              name: H.getCharacterPortraitFile(e),
              path: H.getCharacterPortraitPath(e)
            },
            ...this.skinData[e].skins
          });
        this.syncAllSkinConfig(), this.refreshSkin();
      }
    }), Be({
      name: "whichWaySkinAddInitDyc",
      fn() {
        if (!b.needEnable()) return;
        it.config("WhichWayDynamicSkinSwitch") === "sjzx" && (Ft.appendHook("lib.element.player.init", {
          before(d, i) {
            this.dycSJZX && b.dispose(this.dycSJZX), ht.isDoubleCharacterMode() ? et.showToast("【驶舰之向】:双将时无法使用动皮！", 5e3, "bottomCenter", "sjzx_doubleCharacterWarn") : b.updateDyc(d, this);
          }
        }), Ft.appendHook("lib.element.player.reinit", {
          before(d, i) {
            this.dycSJZX && b.dispose(this.dycSJZX), ht.isDoubleCharacterMode() ? et.showToast("【驶舰之向】:双将时无法使用动皮！", 5e3, "bottomCenter", "sjzx_doubleCharacterWarn") : b.updateDyc(d, this);
          }
        }));
      }
    }), Ze({
      name: "whichWayInitDycDragging",
      fn() {
        b.needEnable() && it.isDeveloperMode() && Gt.create.system(
          "动皮拖拽",
          () => {
            b.draggingDyc(ut.me);
          },
          !0
        );
      }
    }), Ze({
      name: "whichWayInitPortraitDragging",
      fn() {
        Gt.create.system("皮肤拖拽", yr, !0);
      }
    }), Jt({
      name: "whichWaySkinUpdateSkinData_add",
      priority: 899,
      obj: {
        name: "updateSkinData",
        options: {
          name: "<button type=`button`>更新皮肤数据</button>",
          clear: !0,
          async onclick() {
            if (window.whichWaySave.updatingSkinData) {
              et.showToast("[驶舰之向] 正在更新皮肤数据，请勿重复操作...", 3e3, "topLeft", "configTips_updateSkinData_updatingSkinData");
              return;
            }
            window.whichWaySave.updatingSkinData = !0, et.showToast("[驶舰之向] 正在更新皮肤数据...", !0, "topLeft", "configTips_updateSkinData");
            try {
              await ht.autoUpdateSkinData(!0);
            } catch (e) {
              console.error("[whichWaySkin] 皮肤数据更新失败", e), et.showToast("[驶舰之向] 皮肤数据更新失败，详见控制台", 3e3, "topLeft", "configTips_updateSkinData");
              return;
            } finally {
              window.whichWaySave.updatingSkinData = !1, et.removeToastById("configTips_updateSkinData_updatingSkinData");
            }
            et.showToast("[驶舰之向] 皮肤数据更新完成!", 3e3, "topLeft", "configTips_updateSkinData");
          }
        }
      }
    }), Jt({
      name: "WhichWayDynamicSkinSwitch_add",
      priority: 755,
      obj: {
        name: "WhichWayDynamicSkinSwitch",
        options: {
          name: "动皮组件",
          intro: "选择动皮组件",
          init: "sjzx",
          item: {
            sjzx: "驶舰之向",
            piqie: "皮肤切换"
          }
        }
      }
    }), Jt({
      name: "whichwaySkinConfigAdd_enableWhichWayDynamicSkin",
      priority: 756,
      obj: {
        name: "enableWhichWayDynamicSkin",
        options: {
          name: "启用驶舰之向动皮",
          intro: "选择后会启用驶舰之向动皮组件",
          init: !0
        }
      }
    }), Jt({
      name: "whichwaySkinConfigAdd_portraitUseCover",
      priority: 757,
      obj: {
        name: "portraitUseCover",
        options: {
          name: "立绘/皮肤直接用cover铺满",
          intro: "开启后干员的立绘与皮肤只按 background-size:cover 铺满，忽略自定义的位置与缩放设定（pos.json）；关闭则沿用自定义的pos。改完需要换肤或重开一局才生效",
          init: !1
        }
      }
    }), Jt({
      name: "whichwaySkinConfigAdd_skinOverride",
      priority: 754,
      obj: {
        name: "skinOverride",
        options: {
          name: "皮肤配置优先级",
          intro: "选择皮肤配置优先级",
          init: "whichWay",
          item: {
            noname: "本体优先",
            whichWay: "驶舰之向优先",
            qhly: "千幻聆音优先"
          }
        }
      }
    }), await import("./skin-dynamicConfig.js");
  }
  /**
   * 初始化皮肤数据（只会读取本扩展的）
   */
  async initSkinData() {
    await H.initSkinFileIndex(this.skinData);
  }
  /**
   * 保存皮肤数据
   */
  async saveSkinData() {
    await H.writeFileAsJson(
      {
        version: Ce.ext,
        data: this.skinData
      },
      "json:cache/",
      "skin.json"
    );
  }
  /**
   * v1.6 一次性删除皮肤缓存文件。
   *
   * 缓存里烙的是扫描当时的图片路径，立绘/皮肤目录迁移后这些路径就是坏的；
   * 而 autoUpdateSkinData 只要看到缓存版本号和当前扩展版本一致就直接复用，
   * 坏路径会一路活到 1.6.x 的每个小版本。所以 1.6 首次启动时强制删一次，
   * 让它按新目录重建；标记位保证只删一次。
   * @returns 本次是否执行了清理（版本不是 1.6、已清理过、或删除失败时返回 false）
   */
  async clearSkinCacheOnce() {
    if (!Ce.ext.startsWith("1.6") || it.config(rr)) return !1;
    try {
      await H.exsitFile("json:cache/skin.json", "file") && await ut.promises.removeFile(H.compilePath("json:cache/skin.json"));
    } catch (e) {
      return console.error("[whichWaySkin] 删除皮肤缓存失败，将在下次启动重试", e), !1;
    }
    return it.saveConfig(rr, !0), !0;
  }
  /**
   * 自动更新皮肤数据
   * @param forced 是否强制更新
   */
  async autoUpdateSkinData(e = !1) {
    if (await this.clearSkinCacheOnce(), await H.exsitFile("json:cache/skin.json", "file") && e === !1) {
      const { version: d, data: i } = await H.readFile("json:cache/skin.json");
      if (d === Ce.ext) {
        this.skinData = i;
        return;
      }
    }
    await this.initSkinData(), await this.saveSkinData();
  }
  /**
   * 获取角色的皮肤，如果没有指定皮肤，则返回所有皮肤
   * @param name 角色名
   * @param skin 皮肤名（可选）
   * @returns 皮肤路径或皮肤名数组
   */
  getCharacterSkin(e, d) {
    const i = this.skinData[e];
    if (!i) return;
    if (!d) {
      const r = {};
      for (const a in i.skins)
        r[a] = i.skins[a].path;
      return r;
    }
    const t = i.skins[d] ?? i.skins[H.removeExt(d)];
    if (t) return t;
    const n = H.getSkinFileName(e, d);
    return n ? { name: n, path: H.compilePath(`skin:${e}/${n}`) } : void 0;
  }
  /**
   * 皮肤名 → 皮肤目录里**真实存在**的文件名（带扩展名）。
   *
   * 静皮目录里有不少文件名不是「皮肤名.png」（`时遗14.png`、`远行前的野餐.png` 之类），
   * 而动皮数据用的是短名；这里按目录扫描出来的索引取，**取不到就返回 undefined**，
   * 绝不硬拼一个 `{皮肤名}.png`（那在改名过的皮肤上必然 404）。
   * @param name 干员id
   * @param skin 皮肤名或文件名（带不带扩展名都行）
   */
  getSkinFileName(e, d) {
    const i = H.getSkinFileName(e, d);
    if (i) return i;
    const t = H.removeExt(d ?? "");
    return (t ? this.skinData[e]?.skins?.[t] : void 0)?.name;
  }
  /**
   * 把干员的图片/皮肤**添加**到任意节点上（走 `avatarBackground.ts` 的两层背景，而不是引擎的单层背景）
   *
   * 存在的理由：场上头像的立绘由劫持入口自动画，但「主动贴一张干员图」的场景（投稿预览、
   * 自定义面板、对话框卡片）没有劫持可用，直接用 `style.backgroundImage` 就会踩回老问题 ——
   * 立绘的透明区域透出底下的东西。这里统一走 `mountPortrait`，保证和场上头像同一套结构、
   * 同一份位置设定（`pos.json`）。
   * @param node 目标节点：必须是 div，且自身有尺寸（两层背景是 `position:absolute; inset:0`）
   * @param name 干员id
   * @param skin 皮肤名；留空则用该干员当前生效的皮肤
   * @returns 是否画上：解析不到图片或非 div 时返回 false，节点保持原样
   */
  addPortrait(e, d, i) {
    const t = i ? this.getCharacterSkin(d, i)?.path : this.getCurrentSkinPath(d);
    return t ? In(e, t) : (console.warn(`[whichWaySkin] 找不到图片（角色：${d}${i ? `，皮肤：${i}` : ""}），未添加`), !1);
  }
  /**
   * 立绘位置/缩放设定（`json/pos.json` 的内存形态）：干员id → 皮肤名 → `{ x, y, scale }`。
   *
   * 返回的是**活引用**，改它就是在改当前生效的设定（要重绘才看得见，且不会自动落盘）；
   * 想直接落盘调 `flushPortraitPos()`。暴露的用途：控制台查配置、外部面板批量重置。
   */
  get posData() {
    return sn();
  }
  /** 把内存里的立绘设定立刻写进 `json/pos.json`（拖拽松手/退出拖拽时已会自动调，这里给手动兜底） */
  flushPortraitPos() {
    Ue();
  }
  /** 读某干员某皮肤当前生效的立绘设定；没有配置时返回缺省值，不会返回 undefined */
  getPortraitPos(e, d = Kt) {
    return me(e, d);
  }
  /**
   * 设置角色皮肤
   * @returns 是否写入成功：找不到该皮肤时为 false（调用方据此决定要不要更新界面，避免"界面切了但配置没变"）
   */
  setCharacterSkin(e, d) {
    if (it.isDeveloperMode() && console.log(`[whichWaySkin] setCharacterSkin ${e} ${d}`), d === Kt)
      return this.syncSkin({ key: e, del: !0 }), !0;
    const i = this.getCharacterSkin(e, d);
    return i ? (this.syncSkin({ key: e, value: [i.name, i.path] }), !0) : (console.warn(`[whichWaySkin] 找不到皮肤「${d}」（角色：${e}），本次切换已忽略`), !1);
  }
  /**
   * 写一条皮肤配置，并把**同一条选择**同步到千幻与本体存档。
   *
   * 三处配置是三个消费者各看各的：引擎看 `lib.config.skin`（数组）、千幻看 `qhly_skinset.skin`（字符串）、
   * 本扩展看自己的 `skinConfig`。只写自己那一份的话，下一次启动 `syncAllSkinConfig()` 会拿另外两份
   * （其中还停留在旧选择）来覆盖，表现出来就是「换了皮肤，重开又变回去了」。
   */
  syncSkin({ key: e, value: d, del: i }) {
    if (this.checkSkinSetting(), i === !0)
      delete this._skinStore[e], delete window.whichWaySave.skinConfig[e];
    else {
      if (d === void 0) throw new Error("value is undefined");
      this._skinStore[e] = d, window.whichWaySave.skinConfig[e] = d[0];
    }
    it.saveConfig("skinConfig", window.whichWaySave.skinConfig);
    const t = i === !0 ? Lt(e, void 0) : Lt(e, d?.[0]);
    t && ne(e, t, "whichWay");
  }
  /**
   * 当前对局是否是双将。
   *
   * 动皮在双将模式下**一律不渲染**（头像里要同时塞两个人的立绘，动皮会盖住副将）。
   * 这条判定原先只写在 `whichWaySkinAddInitDyc` 的 init/reinit 钩子里，于是
   * `refreshSkin()`（换肤、开关动皮、关武将卡都会调）成了漏网入口 —— 双将模式下
   * 点一下开关就又把动皮挂回去了，与「双将时无法使用动皮！」的提示自相矛盾。
   * 现在收敛到这一个方法，钩子与 `refreshSkin()` 共用。
   *
   * 判定口径同本体：`single` 模式的 `double_character` 是 `single | double | singble`
   * （见 `apps/core/noname/library/index.js` 的机制配置），`singble` = 单双任选，此时仍算双将。
   */
  isDoubleCharacterMode() {
    const e = K.config.mode;
    return e === "single" ? Ot.config("double_character", e) !== "single" : !!Ot.config("double_character", e);
  }
  /**
   * 按当前皮肤配置重绘场上的玩家。
   *
   * 引擎的 `setBackground` 只管「角色 id → 立绘」，对干员来说皮肤是另一套配置（`lib.config.skin`），
   * 所以换肤/同步之后必须重新贴一次图。副将走 `name2`：`player.name` 在双将时是 `a+b/dual` 这种合成名，
   * 拿它去查皮肤表永远查不到。
   */
  refreshSkin() {
    const e = ut.players.concat(ut.dead);
    if (e.length === 0) return;
    const d = !this.isDoubleCharacterMode();
    for (const i of e) {
      if (!d) {
        const n = i.dycSJZX || i.node?.avatar?.dycSJZX || i.node?.avatar2?.dycSJZX;
        n && b.dispose(n);
      }
      const t = i.name1 || i.name;
      t && i.node?.avatar && (i.node.avatar.setBackground(t, "character"), d && b.updateDyc(t, i)), i.name2 && i.node?.avatar2 && (i.node.avatar2.setBackground(i.name2, "character"), d && b.updateDyc(i.name2, i));
    }
  }
  /**
   * 获取角色的当前皮肤
   * @param name 干员id
   * @param igExt 是否去掉扩展名（返回值形态：`夏卉 FA075` / `夏卉 FA075.png`）
   */
  getCurentSkin(e, d = !0) {
    let i = this._skinStore?.[e]?.[0];
    return i || (i = `${Kt}.jpg`), d ? H.removeExt(i) : i;
  }
  /**
   * 「某个武将在本扩展的皮肤配置里应该显示哪张图」—— 与 `getCurrentSkinPath` 的区别在于：
   * **没有选择时返回 undefined**，把「没有配置」与「配置里是一张坏图」分开。
   *
   * 给绘制层用：有结果就用它（本扩展解析的路径最可靠），没有就走引擎自己的 `setBackground`。
   * - 本扩展武将没有选择 ⇒ 立绘（经典形象）；
   * - 其它武将没有选择 ⇒ undefined（交回引擎，`char.img` 之类由引擎处理）；
   * - 其它武将**有**选择 ⇒ 存档里的路径（玩家在千幻/本体里换过动皮/皮肤）。
   * @param name 武将id
   */
  skinPathOf(e) {
    const d = this._skinStore?.[e]?.[1];
    if (typeof d == "string" && d.length > 0) return d;
    if (window.whichWaySave?.hasChar?.(e) === !0) return H.getCharacterPortraitPath(e);
  }
  /**
   * 获取角色的当前皮肤路径
   */
  getCurrentSkinPath(e) {
    let d = this._skinStore?.[e]?.[1];
    if (!d) {
      if (!window.whichWaySave.hasChar(e)) {
        const i = Ot.character(e);
        if (!i) return `image/character/${e}.jpg`;
        if (i.img !== void 0) return i.img;
        if (i.trashBin) {
          for (let t of i.trashBin)
            if (t.startsWith("ext:"))
              return t.replace("ext:", "extension/");
        }
        return `image/character/${e}.jpg`;
      }
      d = H.getCharacterPortraitPath(e);
    }
    return d;
  }
  /**
   * 检查皮肤设置,不全的自动补全,并且判断是否需要同步
   */
  checkSkinSetting() {
    K.config.qhly_skinset ??= {
      skin: {
        //key-value方式，存放武将皮肤名
      },
      skinAudioList: {
        //key-value方式，存放武将皮肤配音
      },
      audioReplace: {
        //key-value方式，存放配音映射逻辑。
      },
      djtoggle: {}
    }, K.config.qhly_skinset.skin ??= {}, K.config.qhly_skinset.skinAudioList ??= {}, K.config.qhly_skinset.audioReplace ??= {}, K.config.qhly_skinset.djtoggle ??= {}, K.config.skin ??= {}, this._skinStore = this._skinStore || {};
  }
  /**
   * 选择冲突皮肤
   */
  showConflictedSkin() {
    const e = Gt.create.div(".conflictedSkinOverlay-whichWaySkin .whichWayOverlay", document.body);
    return Nr(en).mount(e), new Promise((d) => {
      this.pendingReslove.showConflictedSkin = d;
    });
  }
  /**
   * 合并三份皮肤存档（本扩展 / 本体 / 千幻），并写回三处。
   *
   * 合并规则（`skinOverride` 配置决定「谁排最后」，排最后的源赢）：
   * - **本扩展武将**：以本扩展的皮肤表为准。干员的皮肤由本扩展提供，存档里只需记住**皮肤名**，
   *   路径一律按名字从本次扫描出的皮肤表重新解析 —— 存盘里的旧路径（目录迁移、改名）不能压住真实位置。
   *   解析不到就**保留原选择**而不是删键：删键等于把玩家选好的皮肤悄悄退回「经典形象」。
   * - **非本扩展武将**：原样保留，只剔除 `undefined`/`null` 的路径。
   *   以前这里是「解析不到就删键」，而本扩展的皮肤表里根本没有本体武将 ——
   *   于是本体武将的动皮选择在每次启动时都被删掉，再被本扩展的存档覆盖成「经典形象」（重开即丢）。
   */
  syncAllSkinConfig() {
    if (this._isSyncing) return;
    this._isSyncing = !0, this.checkSkinSetting();
    const e = this, d = {}, i = (f, l, p) => {
      if (typeof l != "string" || l.length === 0) return;
      if (window.whichWaySave?.hasChar?.(f) === !0) {
        const o = e.getCharacterSkin(f, l)?.path ?? (typeof p == "string" && p.length > 0 ? p : void 0);
        if (o === void 0) return;
        d[f] = [l, o];
        return;
      }
      typeof p == "string" && p.length > 0 && (d[f] = [l, p]);
    }, t = (f, l) => {
      if (!(!f || typeof f != "object"))
        for (const p in f) {
          if (p === "qhly_config") continue;
          const u = f[p];
          l ? typeof u == "string" && i(p, u, e.getCharacterSkin(p, H.removeExt(u))?.path) : Array.isArray(u) && typeof u[0] == "string" ? i(p, u[0], u[1]) : typeof u == "string" && i(p, u, `image/skin/${p}/${u}.jpg`);
        }
    }, n = it.config("skinOverride"), r = [
      { key: "whichWay", run: () => t(window.whichWaySave?.skinConfig || {}, !0) },
      { key: "noname", run: () => t(K.config.skin || {}, !1) },
      { key: "qhly", run: () => t(K.config.qhly_skinset?.skin || {}, !0) }
    ], a = r.findIndex((f) => f.key === n);
    a !== -1 && r.push(...r.splice(a, 1));
    try {
      r.forEach((u) => u.run());
      for (const u of [window.whichWaySave?.skinConfig, K.config.qhly_skinset?.skin])
        if (!(!u || typeof u != "object"))
          for (const o in u) {
            const h = u[o];
            typeof h == "string" && h.length > 0 && !(o in d) && i(o, h, e.getCharacterSkin(o, H.removeExt(h))?.path);
          }
      const f = K.config.skin;
      if (f && typeof f == "object")
        for (const u in f) {
          if (u === "qhly_config") continue;
          const o = f[u];
          Array.isArray(o) && typeof o[0] == "string" && o[0].length > 0 && !(u in d) && i(u, o[0], o[1]);
        }
      const l = {};
      for (const [u, o] of Object.entries(this._skinStore))
        Array.isArray(o) && typeof o[0] == "string" && typeof o[1] == "string" && o[1].length > 0 && (l[u] = o);
      Object.assign(l, d);
      const p = this.transformSkinData(l);
      this._skinStore = l, window.whichWaySave.skinConfig = p, zn(l), it.saveConfig("skinConfig", window.whichWaySave.skinConfig);
    } finally {
      this._isSyncing = !1;
    }
  }
  /**
   * 将「本扩展内存存档」（`干员id → [文件名, 路径]`）转成**字符串形态**（`干员id → 文件名`）。
   *
   * 这一形态同时喂给 `window.whichWaySave.skinConfig` 与千幻的 `qhly_skinset.skin`，所以必须与它们
   * 对「经典形象」的约定一致：**删键**，不是写一个值。
   *
   * 为什么：本扩展内存里「经典形象」是 `[char_002_amiya.png, 立绘路径]`，直接转字符串就会变成
   * `qhly_skinset.skin[干员] = 'char_002_amiya.png'`，千幻会去 `skin/{id}/char_002_amiya.png` 找 ⇒ 必然 404，
   * 而且 `qhly_getSkin()` 拿到非空值后不再走它的「经典形象」分支。
   */
  transformSkinData(e) {
    const d = {};
    for (const [i, t] of Object.entries(e)) {
      const n = Array.isArray(t) && typeof t[0] == "string" ? t[0] : "";
      n && H.removeExt(n) !== Kt && H.removeExt(n) !== H.removeExt(H.getCharacterPortraitFile(i)) && (d[i] = n);
    }
    return d;
  }
  /**
   * 清除皮肤配置
   */
  clearSkinConfig() {
    if (!it.isDeveloperMode()) {
      console.warn("WhichWaySkin.clearSkinConfig can only be called in developer mode.");
      return;
    }
    for (const e in this._skinStore)
      delete this._skinStore[e];
  }
  initConfictedSkins() {
    this.checkSkinSetting();
    const e = window.whichWaySave.skinConfig, d = K.config.skin, i = ae() ? {} : d || {}, t = K.config.qhly_skinset?.skin || {}, n = this.confictedSkins.selected;
    for (const r in e)
      n[r] && [e[r], i[r], t[r]].includes(n[r]) || window.whichWaySave.hasChar(r) && (i[r] && Array.isArray(i[r]) && i[r][0] !== e[r] && (this.confictedSkins.add(r, i[r][0], "noname"), this.confictedSkins.add(r, e[r], "whichWay")), t[r] && t[r] !== e[r] && (this.confictedSkins.add(r, t[r], "qhly"), this.confictedSkins.add(r, e[r], "whichWay")));
  }
  /**
   * 皮肤数据：干员id → { name, skins: { 皮肤名 → { name: 文件名, path: 绝对路径 } } }
   * 由 `initSkinData()`（= `whichWayFile.initSkinFileIndex()`）重建，缓存里存的就是这个形状。
   */
  skinData = {};
  /**
   * 共享的皮肤配置对象
   *
   * 路径一定是非空字符串：`[皮肤名, undefined]` 会被引擎贴成 `url(undefined)` 并挤掉有效的 `char.img`，
   * 写入口（`syncAllSkinConfig` 的 `store()` 与 `setCharacterSkin`）都保证解析不到就不写键。
   */
  _skinStore = {};
  _isSyncing = !1;
  /**
   * 冲突的皮肤
   */
  confictedSkins = nn;
  /**
   * 等待的Promise
   */
  pendingReslove = {};
}
const ht = new qn();
await ht.init();
Yn({ skin: ht, spine: b });
bn();
Ne({
  name: "WhichWaySkin_dev",
  fn: () => {
    window.whichWaySkin = ht;
  }
});
window.whichWay.register("skin", ht);
const oi = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWaySkin: ht
}, Symbol.toStringTag, { value: "Module" }));
export {
  Kt as D,
  ve as a,
  si as b,
  oi as c,
  Vn as e,
  Pe as i,
  In as m,
  b as s,
  ht as w
};
