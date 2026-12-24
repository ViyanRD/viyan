# ViyanTech · ویان‌تک

[Explore VitaBand](https://viyanrd.github.io/viyan/) · [Watch the teaser](./assets/vitaband.mp4) · [Deployment notes](./DEPLOY.md)

We’re three electrical engineering students at Isfahan University of Technology. This repository hosts our **English and Persian team website**. The interactive showcase lets you switch between VitaBand’s enclosure, internal assembly and circuit board.

<p dir="rtl">ما سه دانشجوی مهندسی برق دانشگاه صنعتی اصفهان هستیم. در وب‌سایت دوزبانهٔ تیم، می‌توانید نمونهٔ اولیهٔ ساعت ویتابند را از سه زاویه ببینید: بدنه، چیدمان قطعات و برد الکترونیکی. این مخزن کد وب‌سایت تیم است، نه فایل‌های ساخت ساعت.</p>

## Inside VitaBand

| Enclosure · بدنه | Assembly · اجزا | PCB · برد |
| :---: | :---: | :---: |
| <img src="./assets/img/case.webp" width="250" alt="VitaBand enclosure and display"> | <img src="./assets/img/stack.webp" width="142" alt="Exploded view of the display, battery and board"> | <img src="./assets/img/pcb.webp" width="250" alt="Component side of the VitaBand circuit board"> |

VitaBand is a smartwatch prototype for studying heart rate, oxygen saturation, temperature and motion. The site pairs the three hardware views with a chaptered video. The renders illustrate the design, not clinical performance.

**Team:** [Sina Yeganeh](https://github.com/sina-yeganeh) · [Ali Moeini](https://github.com/opaip) · [Behrad Kabiri Samani](https://github.com/Behrad-bs)

## Run locally · اجرای محلی

From the repository root, run the following command and open [localhost:8000](http://127.0.0.1:8000/). No build step or package manager is required.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

<p dir="rtl">دستور بالا را در ریشهٔ مخزن اجرا کنید. برای تغییر متن‌ها و مشخصات اعضا، هر دو نسخهٔ فارسی و انگلیسی را در فایل داده‌ها به‌روز کنید. پیش از انتشار، چیدمان راست‌به‌چپ و چپ‌به‌راست را روی موبایل هم بررسی کنید.</p>

## Where to edit

| Change | Source |
| --- | --- |
| Team profiles, projects and translations | [Site data](./assets/js/data.js) — keep each English/Persian pair together |
| Page structure, hardware views and video chapters | [HTML](./index.html) |
| Language, theme, profile dialogs and interactions | [JavaScript](./assets/js/main.js) |
| Responsive layout, colors and motion | [Stylesheet](./assets/css/style.css) |
| Renders, portraits and logos | [Images](./assets/img/) |

Before deploying, check both languages and themes, keyboard navigation, reduced motion, and the video chapter controls. Keep asset URLs relative so they resolve under the GitHub Pages project path.
