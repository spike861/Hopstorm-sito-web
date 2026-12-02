import React, { useEffect, useRef, useState } from 'react';
import { useIntro } from '../introContext';
import { trackEvent } from '../utils/analytics';
import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const HERO_FIRST_DESKTOP = 'hf_0073_sxijow.jpg';

const FRAME_IDS_DESKTOP = [
  "vwo695","bjgoht","tioru0","t87brs","kafm2d","shdyql","ivecs6","fgy7sb",
  "krouiq","odzlxv","korz1d","esgidb","vekphl","g7pvgo","qdxjiv","ljsh3q",
  "mdbgji","oxyphu","npskvt","l6smc9","jsghn9","qokrip","z2ukzf","m14snw",
  "y6bifz","w0939a","hdkr0n","nmtgla","vn4dk7","yrvibw","wtmbcc","c7o6q7",
  "upleba","lj1wmb","brjt6u","zvvboi","txb7ft","tlodla","s0vsca","dohzwj",
  "mtfvih","jvobjp","rmpxju","yjcrl6","l5r3p6","slamwe","nugx6a","aongcy",
  "p9zi1o","uiyalr","x30o6t","vqncnk","fbbe0n","pw4lpw","dbwwyx","r9zcgq",
  "bqwucw","psqool","genljt","q9dq0e","vvjfjt","k5fyyn","fwbbp5","rm3vrl",
  "jkpqv8","nngybo","x8bqq3","akt2nh","s4qm1i","aelmbq","qmcnhc","cu3dzw",
  "sxijow","clj7xy","gbvaoc","rt5wrb","wdicpv","kuky3w","di1sa2","wtzoif",
  "i5y26i","isazpi","qalj5p","fh5iuz","tybllj","gjrd5f","jyo3uy","gfg2di",
  "ssvx2t","cwe6v1","xlnnvj","tjpnuw","yufbvx","iaoyo7","riijsl","mobvl0",
  "tz7uen","l5txdk","wlvjsn","riv2cy","shvmnz","cqp4nq","qf1tni","ozhjxr",
  "gdbzmf","hkebvy","ue8zyf","zxdgao","di4fgx","c6zpvu","wannrf","ak9b7h",
  "xqdszv","aauvjb","aomib9","ve6sq5","cns7lk","yi8sr0","h8jmjs","b5i1q2",
  "rvvgnz","pfqou8","dugkkj","lmxqdi","curolz","memqtp","cxardh","vcg3kq",
  "en9wzh","fldcwp","dpe38e","w7qhpz","vwg5uy","wqzh42","k6nwca","lbsze5",
  "xvuq7y","b38gpt","zhliky","ly1zpw","ojhe9t","d9wzeb","eb6rby","eogrkl",
  "t1qv4z"
];

const FRAME_URLS_MOBILE = [
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818829/hf_0001_ryu8ra.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818829/hf_0002_f4x9c8.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818830/hf_0003_rd71cf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818831/hf_0004_ghg6y9.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818832/hf_0005_zlx2td.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818833/hf_0006_wavlcl.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818834/hf_0007_aiyfgg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818835/hf_0008_br7vgb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818837/hf_0009_nh8vqb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818838/hf_0010_p5lbuc.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818839/hf_0011_garf8r.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818840/hf_0012_qzjgbn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818841/hf_0013_d2ymcm.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818842/hf_0014_ljs0kj.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818843/hf_0015_cnhnnf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818844/hf_0016_mn6z5y.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818845/hf_0017_bqfluh.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818847/hf_0018_t58cbf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818848/hf_0019_uoleb1.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818849/hf_0020_rq2e2a.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818850/hf_0021_rbvtn3.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818851/hf_0022_bctwmp.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818852/hf_0023_skuakp.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818853/hf_0024_srneyy.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818854/hf_0025_ya9ipn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818855/hf_0026_jauvfl.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818857/hf_0027_jmrcj9.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818858/hf_0028_b0q7mg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818859/hf_0029_oryb8c.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818860/hf_0030_sghxqj.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818861/hf_0031_oehimx.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818862/hf_0032_rtbm41.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818863/hf_0033_j6xyxn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818864/hf_0034_f0icwe.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818865/hf_0035_v1ewxz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818866/hf_0036_fajtrr.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818868/hf_0037_o51k8l.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818869/hf_0038_kqpkhu.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818870/hf_0039_wdnteg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818871/hf_0040_aihmre.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818872/hf_0041_t3ix5m.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818873/hf_0042_jhkpsv.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818875/hf_0043_gkrtyr.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818876/hf_0044_h7vphn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818877/hf_0045_oryy45.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818878/hf_0046_rmtwlz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818879/hf_0047_olxhpv.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818880/hf_0048_axpsfx.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818881/hf_0049_r6ffsq.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818882/hf_0050_tjlxg9.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818883/hf_0051_petotu.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818885/hf_0052_terzka.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818886/hf_0053_rupxmn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818887/hf_0054_uto5jn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818888/hf_0055_nedpqr.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818889/hf_0056_rdm0i1.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818890/hf_0057_nb4kdq.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818891/hf_0058_g1od4h.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818893/hf_0059_uflpl7.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818894/hf_0060_dv0yf3.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818895/hf_0061_sjlmpy.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818896/hf_0062_ipcvos.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818897/hf_0063_x2c0mn.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818898/hf_0064_buafgu.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818899/hf_0065_cxykz5.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818901/hf_0066_mxczpi.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818902/hf_0067_up3aly.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818903/hf_0068_kklpx8.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818904/hf_0069_nri19g.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818905/hf_0070_plcagt.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818906/hf_0071_k8zt6b.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818907/hf_0072_wfxzib.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818908/hf_0073_abvcim.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818910/hf_0074_wv89gb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818911/hf_0075_rkpx8r.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818912/hf_0076_fukocb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818913/hf_0077_kz5ujf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818914/hf_0078_rxdc6y.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818915/hf_0079_yqcpju.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818916/hf_0080_jjawnr.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818918/hf_0081_blokmg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818919/hf_0082_cl3xrs.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818920/hf_0083_topdtl.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818921/hf_0084_owxenj.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818923/hf_0085_xfpxcq.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818924/hf_0086_madqxa.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818925/hf_0087_e4rim6.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818926/hf_0088_rbeujg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818927/hf_0089_ej7tph.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818928/hf_0090_nmc8l6.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818929/hf_0091_qzhhyj.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818931/hf_0092_qacqhw.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818932/hf_0093_thuunm.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818933/hf_0094_m4dkmg.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818934/hf_0095_a1bxwx.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818935/hf_0096_togx7n.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818936/hf_0097_ivipdf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818937/hf_0098_z0zr28.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818938/hf_0099_xqiwp0.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818940/hf_0100_aqhuht.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818941/hf_0101_h7u8u7.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818942/hf_0102_eab4xu.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818943/hf_0103_nshp5c.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818944/hf_0104_asqhuz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818945/hf_0105_awju5a.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818946/hf_0106_sqa8cf.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818947/hf_0107_wk0qd5.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818949/hf_0108_kgj02y.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818950/hf_0109_v9ub69.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818951/hf_0110_rotja2.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818952/hf_0111_mtxyut.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818953/hf_0112_gyftll.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818954/hf_0113_imdabc.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818955/hf_0114_lyacou.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818956/hf_0115_bghcjj.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818957/hf_0116_w1dyy7.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818959/hf_0117_wlbgrs.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818960/hf_0118_ralayb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818961/hf_0119_nckgkp.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818962/hf_0120_e3hq1z.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818963/hf_0121_wh7rub.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818964/hf_0122_fuq3q0.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818965/hf_0123_e6rrmm.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818966/hf_0124_ssianz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818968/hf_0125_zbxacb.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818969/hf_0126_h8vmop.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818970/hf_0127_iy691f.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818971/hf_0128_zulfec.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818972/hf_0129_cvccve.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818973/hf_0130_yid2re.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818974/hf_0131_wloqn0.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818975/hf_0132_gm0lnp.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818977/hf_0133_yhw3yk.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818978/hf_0134_wzetpw.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818979/hf_0135_aptc30.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818980/hf_0136_bphowz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818981/hf_0137_uyolzx.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818982/hf_0138_nmxev6.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818983/hf_0139_r1vgjm.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818985/hf_0140_am9gny.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818986/hf_0141_ioyqc3.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818987/hf_0142_lteeur.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818988/hf_0143_q3otrz.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818989/hf_0144_x1bduk.jpg",
  "https://res.cloudinary.com/dcbomk6i8/image/upload/v1787818990/hf_0145_nfuj5j.jpg"
];

const HERO_FIRST_MOBILE = FRAME_URLS_MOBILE[72];
const MOBILE_MEDIA_QUERY = '(max-width: 767px), (max-width: 1023px) and (orientation: portrait)';

function detectMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const isIOS = /iP(hone|ad|od)/.test(navigator.platform) || (navigator.userAgent.includes('Mac') && 'ontouchend' in document);
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches || isIOS;
}

export default function HopStormHero() {
  const containerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = React.useState<boolean>(detectMobileViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handler = () => setIsMobile(detectMobileViewport());
    handler();
    mql.addEventListener('change', handler);
    window.addEventListener('resize', handler, { passive: true });
    return () => {
      mql.removeEventListener('change', handler);
      window.removeEventListener('resize', handler);
    };
  }, []);

  const { reduced } = useIntro();

  useEffect(() => {
    if (reduced) {
      setScrollProgress(1);
      return;
    }

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / travel));
      setScrollProgress(p);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [reduced]);

  useEffect(() => {
    const CONFIG = {
      anchors: { left: 144, center: 72, right: 0 },
      smoothing: 0.14,
      easing: 0.85,
      fit: isMobile ? 1.0 : 0.25,
      focal: isMobile ? { x: 0.5, y: 0.20 } : { x: 0.5, y: 0.24 },
      maxUpscale: isMobile ? 2.0 : 1.25
    };

    const N = isMobile ? FRAME_URLS_MOBILE.length : FRAME_IDS_DESKTOP.length;

    const stage = stageRef.current;
    if (!stage) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const initialCw = Math.round(stage.clientWidth * dpr);
    const LADDER = [960, 1280, 1600, 1920];
    const needed = Math.ceil(initialCw);
    // Mobile sequence frames are native 1080x1920 portrait; pick crisp 800 or 1080 based on rendered pixels
    const loadWidth = isMobile
      ? (needed <= 800 ? 800 : 1080)
      : Math.min(1920, LADDER.find((w) => w >= needed) ?? 1920);

    const frameUrl = (i: number, w: number) => {
      if (isMobile) {
        return cloudinaryUrl(FRAME_URLS_MOBILE[i], { width: w, crop: 'scale' });
      }
      const publicId = `hf_${String(i + 1).padStart(4, "0")}_${FRAME_IDS_DESKTOP[i]}.jpg`;
      return cloudinaryUrl(publicId, { width: w, crop: 'scale' });
    };

    let canvas: HTMLCanvasElement | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let rAF = 0;
    let progressiveTimer: ReturnType<typeof setTimeout> | null = null;
    let progressiveRunning = false;
    let inView = false;
    let unmounted = false;

    let currentFrame = CONFIG.anchors.center;
    let lastDrawn = -1;
    let lastTime = performance.now();
    const frames: (HTMLImageElement | null)[] = new Array(N).fill(null);
    let targetX = 0.5;
    let moved = false;
    let isFallback = false;

    function setupFallback() {
      if (isFallback) return;
      isFallback = true;
      setCanvasReady(false);
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas.remove();
        canvas = null;
      }
      cancelAnimationFrame(rAF);
    }

    function initCanvas() {
      if (getComputedStyle(stage!).position === "static") stage!.style.position = "relative";
      const existingCanvas = stage!.querySelector('canvas');
      if (existingCanvas) existingCanvas.remove();

      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "hero-canvas";
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;display:block;background:none;";
      stage!.prepend(canvas);

      canvas.addEventListener("contextlost", (e) => {
        e.preventDefault();
        setupFallback();
      });

      try {
        ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("No context");
      } catch {
        setupFallback();
        return false;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      return true;
    }

    function pauseCanvas() {
      inView = false;
      progressiveRunning = false;
      if (progressiveTimer) {
        clearTimeout(progressiveTimer);
        progressiveTimer = null;
      }
      cancelAnimationFrame(rAF);
    }

    function unmountCanvas() {
      unmounted = true;
      pauseCanvas();
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas.remove();
        canvas = null;
      }
      frames.forEach((img) => {
        if (img) img.src = "";
      });
      frames.fill(null);
      setCanvasReady(false);
    }

    function onMove(e: PointerEvent | MouseEvent) {
      if ('pointerType' in e && e.pointerType === 'touch') return;
      targetX = Math.min(1, Math.max(0, e.clientX / Math.max(1, innerWidth)));
      moved = true;
    }

    let startX = 0, startXValue = 0, axis: "x" | "y" | null = null;
    let lastTouchX = 0, lastTouchY = 0;
    function onTouchStart(e: TouchEvent) {
      if (!e.touches.length) return;
      moved = true;
      startX = e.touches[0].clientX;
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
      startXValue = targetX;
      axis = null;
      startProgressiveLoading();
    }
    function onTouchMove(e: TouchEvent) {
      if (!e.touches.length) return;
      const touch = e.touches[0];
      const dx = touch.clientX - lastTouchX;
      const dy = touch.clientY - lastTouchY;
      if (!axis) {
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        }
      }
      if (axis === "x") {
        const newTarget = startXValue + ((touch.clientX - startX) / Math.max(1, innerWidth)) * 1.6;
        targetX = Math.min(1, Math.max(0, newTarget));
      }
    }
    function onTouchEnd() {
      axis = null;
    }

    function targetFrame() {
      const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (!reduced && isTouchOnly && !moved) {
        const now = performance.now();
        targetX = 0.5 + 0.32 * Math.sin(now / 4200 * Math.PI * 2);
      }
      const s = (targetX - 0.5) * 2;
      const e = Math.sign(s) * Math.pow(Math.abs(s), CONFIG.easing);
      const a = CONFIG.anchors;
      return e < 0
        ? a.center + (a.left - a.center) * -e
        : a.center + (a.right - a.center) * e;
    }

    function loadFrameAsync(i: number, highPriority = false, onDone?: () => void) {
      if (unmounted || i < 0 || i >= N || frames[i] || isFallback) {
        onDone?.();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous";
      if (highPriority) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
      }
      img.onload = () => {
        if (!isFallback && !unmounted) {
          frames[i] = img;
          if (inView && i === CONFIG.anchors.center && lastDrawn === -1) {
            draw(i);
            lastDrawn = i;
          }
        }
        onDone?.();
      };
      img.onerror = () => {
        if (frames[i] === img) frames[i] = null;
        onDone?.();
      };
      img.src = frameUrl(i, loadWidth);
      frames[i] = img;
    }

    // Build outward frame loading order starting near center anchor
    function buildProgressiveQueue(): number[] {
      const q: number[] = [];
      for (let d = 1; d < N; d++) {
        if (CONFIG.anchors.center - d >= 0 && !frames[CONFIG.anchors.center - d]) {
          q.push(CONFIG.anchors.center - d);
        }
        if (CONFIG.anchors.center + d < N && !frames[CONFIG.anchors.center + d]) {
          q.push(CONFIG.anchors.center + d);
        }
      }
      return q;
    }

    let progressiveQueue: number[] = [];

    function pumpProgressiveQueue(batchSize: number) {
      if (unmounted || !inView || isFallback || progressiveQueue.length === 0) {
        progressiveRunning = false;
        return;
      }
      let completed = 0;
      const batch = progressiveQueue.splice(0, batchSize);
      for (const idx of batch) {
        loadFrameAsync(idx, false, () => {
          completed += 1;
          if (completed === batch.length && !unmounted && inView && !isFallback) {
            if (isMobile) {
              setTimeout(() => pumpProgressiveQueue(2), 60);
            } else {
              requestAnimationFrame(() => pumpProgressiveQueue(4));
            }
          }
        });
      }
    }

    function startProgressiveLoading() {
      if (progressiveRunning || unmounted || !inView || isFallback) return;
      progressiveQueue = buildProgressiveQueue();
      if (progressiveQueue.length === 0) return;
      progressiveRunning = true;
      pumpProgressiveQueue(isMobile ? 2 : 4);
    }

    function tick(now: number) {
      if (isFallback || unmounted || !inView) return;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const k = 1 - Math.pow(1 - CONFIG.smoothing, (dt * 60) / 1000);
      currentFrame += (targetFrame() - currentFrame) * k;

      const idx = Math.max(0, Math.min(N - 1, Math.round(currentFrame)));

      if (!frames[idx]) {
        loadFrameAsync(idx);
      }

      if (idx !== lastDrawn) {
        draw(idx);
        lastDrawn = idx;
      }
      rAF = requestAnimationFrame(tick);
    }

    function nearestLoaded(i: number) {
      if (frames[i] && frames[i]!.complete && frames[i]!.naturalWidth > 0) return frames[i];
      for (let d = 1; d < N; d++) {
        if (i - d >= 0 && frames[i - d] && frames[i - d]!.complete && frames[i - d]!.naturalWidth > 0) return frames[i - d];
        if (i + d < N && frames[i + d] && frames[i + d]!.complete && frames[i + d]!.naturalWidth > 0) return frames[i + d];
      }
      return null;
    }

    function draw(i: number) {
      if (isFallback || !canvas || !ctx) return;
      const img = nearestLoaded(i);
      if (!img) return;

      const cw = canvas.width, ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      const coverScale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const containScale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      let scale = containScale + (coverScale - containScale) * CONFIG.fit;
      scale = Math.min(scale, Math.max(coverScale, CONFIG.maxUpscale));
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;

      try {
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - dw) * CONFIG.focal.x, (ch - dh) * CONFIG.focal.y, dw, dh);
        setCanvasReady(true);
      } catch {
        setupFallback();
      }
    }

    function resize() {
      if (isFallback || !canvas || !ctx) return;
      const curDpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(stage!.clientWidth * curDpr);
      canvas.height = Math.round(stage!.clientHeight * curDpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastDrawn = -1;
      draw(Math.round(currentFrame));
    }

    io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        inView = true;
        if (!isFallback) {
          if (!canvas) {
            if (!initCanvas()) return;
          }
          resize();
          lastTime = performance.now();
          cancelAnimationFrame(rAF);
          rAF = requestAnimationFrame(tick);
          // Preload center frame first with high priority; stream remaining frames cleanly
          loadFrameAsync(CONFIG.anchors.center, true, () => {
            if (unmounted || !inView || isFallback) return;
            requestAnimationFrame(() => {
              if (unmounted || !inView || isFallback) return;
              if (progressiveTimer) clearTimeout(progressiveTimer);
              progressiveTimer = setTimeout(
                () => startProgressiveLoading(),
                isMobile ? 900 : 250
              );
            });
          });
        }
      } else {
        pauseCanvas();
      }
    }, { rootMargin: '30%' });

    io.observe(stage);
    ro = new ResizeObserver(resize);
    ro.observe(stage);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mousemove", onMove);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      unmountCanvas();
    };
  }, [isMobile, reduced]);

  const firstFrameMobileUrl = cloudinaryUrl(HERO_FIRST_MOBILE, { width: 800, crop: 'scale' });
  const firstFrameDesktopUrl = cloudinaryUrl(HERO_FIRST_DESKTOP, { width: 1280, crop: 'scale' });
  const firstFrameDesktopSrcSet = cloudinarySrcSet(HERO_FIRST_DESKTOP, [960, 1280, 1600, 1920], { crop: 'scale' });
  const scaleTransform = reduced ? 'none' : `scale(${(1 + scrollProgress * 0.04).toFixed(4)})`;

  return (
    <section
      ref={containerRef}
      id="hero-root"
      aria-label="Introduzione Hop Storm"
      className={`relative w-full bg-black mx-auto ${reduced ? 'h-[100dvh] min-h-[600px]' : 'h-[150dvh]'}`}
    >
      <div
        ref={stageRef}
        className={`w-full h-[100dvh] min-h-[580px] overflow-hidden touch-pan-y ${reduced ? 'relative' : 'sticky top-0'}`}
      >
        {/* Declarative First-Frame LCP Poster (preloaded with fetchpriority="high") */}
        <picture
          aria-hidden="true"
          className={`absolute inset-0 z-0 pointer-events-none block transition-opacity duration-200 ${canvasReady ? 'opacity-0' : 'opacity-100'}`}
          style={{ transform: scaleTransform, transformOrigin: '50% 30%' }}
        >
          <source media="(max-width: 767px), (max-width: 1023px) and (orientation: portrait)" srcSet={firstFrameMobileUrl} />
          <source media="(min-width: 1024px), (min-width: 768px) and (orientation: landscape)" srcSet={firstFrameDesktopSrcSet} sizes="100vw" />
          <img
            src={isMobile ? firstFrameMobileUrl : firstFrameDesktopUrl}
            alt=""
            crossOrigin="anonymous"
            fetchPriority="high"
            loading="eager"
            decoding="sync"
            className="w-full h-full object-cover object-[50%_20%] md:object-[50%_24%] block"
          />
        </picture>

        <style>{`
          @keyframes float-scroll {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(8px); }
          }
          @media (prefers-reduced-motion: reduce) {
            .hero-scroll-line { animation: none !important; }
          }
        `}</style>

        {/* Radial Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.45)_100%)] z-10 pointer-events-none"
          style={{ opacity: reduced ? 1 : Math.min(1, 0.55 + scrollProgress * 0.45) }}
        />

        {/* Bottom Scrim for contrast while keeping the gorilla's face clear in the upper-middle frame */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[62%] md:h-[55%] bg-gradient-to-t from-black via-black/80 to-transparent z-10 pointer-events-none"
        />

        {/* Content Overlays anchored at bottom so headline/card/CTAs do not cover the gorilla's face */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end text-center px-4 sm:px-6 pb-2 sm:pb-6 md:pb-8 pt-20 z-20">
          <div className="flex flex-col items-center justify-end max-w-4xl w-full">
            <h1
              className="flex flex-col md:block items-center text-center text-[clamp(1.85rem,7.5vw,2.85rem)] md:text-5xl lg:text-6xl xl:text-7xl leading-[0.95] tracking-tight font-bold text-white mb-2 sm:mb-3 drop-shadow-2xl"
              style={{ textShadow: "0 2px 24px rgba(0,0,0,0.9)" }}
            >
              <span className="sr-only">Hop Storm — Birrificio Artigianale a Roma. </span>
              <span aria-hidden="true">NON È PER TUTTI.</span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-white/95 max-w-2xl mb-2.5 sm:mb-4 leading-relaxed font-normal bg-black/70 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2 md:px-6 md:py-3 shadow-2xl mx-auto">
              Hop Storm è un birrificio artigianale indipendente a Roma: produciamo <strong className="font-semibold text-[#FFC857]">Fresh Wave</strong>, <strong className="font-semibold text-[#FF6B5E]">Red Moon</strong> ed <strong className="font-semibold text-[#FFA726]">Enjoy</strong>, birre di carattere servite senza compromessi a privati e locali.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center items-center pointer-events-auto w-full max-w-md sm:max-w-none sm:w-auto">
              <a
                href="/shop"
                onClick={() => trackEvent('click_order', { posizione: 'hero' })}
                className="min-h-[44px] inline-flex items-center justify-center bg-[#D4A24E] text-black hover:bg-white transition-colors px-7 py-2.5 rounded-full font-bold text-xs md:text-sm uppercase tracking-wider shadow-lg w-full sm:w-auto text-center"
              >
                Ordina Online
              </a>
              <a
                href="#per-i-locali"
                className="min-h-[44px] inline-flex items-center justify-center bg-black/75 border border-white/25 text-white hover:bg-white/15 transition-colors px-7 py-2.5 rounded-full font-bold text-xs md:text-sm uppercase tracking-wider backdrop-blur-md w-full sm:w-auto text-center"
              >
                Diventa Partner
              </a>
            </div>

            <div className="mt-1.5 sm:mt-3 flex items-center justify-center gap-4 pointer-events-auto">
              {!reduced && (
                <a
                  href="#le-nostre-birre"
                  className="min-h-[44px] inline-flex items-center justify-center text-xs font-medium uppercase tracking-widest text-white/80 hover:text-[#D4A24E] underline underline-offset-4 px-3 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A24E]"
                >
                  Salta animazione
                </a>
              )}
              {!reduced && (
                <div
                  aria-hidden="true"
                  className="hidden sm:flex items-center gap-2 pointer-events-none transition-opacity duration-300"
                  style={{ opacity: scrollProgress < 0.2 ? 0.7 : 0 }}
                >
                  <span className="text-white/75 text-[11px] tracking-[0.25em] font-medium uppercase">SCORRI</span>
                  <div className="hero-scroll-line w-6 h-[1px] bg-white/60" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
