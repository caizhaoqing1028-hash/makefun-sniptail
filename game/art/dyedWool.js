export const dyes = [
  ['#06383a','#106655','#189372','#58c84c','#c9f579','#296c62','#ff829d','#fff0a8','#ffd287','#a9e0de','#76b3c6'],
  ['#631c4d','#99284f','#db4167','#ff7981','#ffbaaa','#892f67','#fff6cc','#fff0c5','#ffc58e','#f0d0ec','#ce9bc9'],
  ['#662d32','#973925','#c65219','#f28a19','#ffca3d','#a14126','#fff5bc','#fff8df','#ffdc93','#d6eeee','#99cfce'],
  ['#232c66','#2f4494','#2578c3','#39bbeb','#a3faff','#165ba0','#ffd254','#fffce5','#ffdca5','#c3ddff','#8daae9'],
  ['#331b58','#52237e','#783fc0','#af72ef','#ecaeff','#62289b','#4bebd8','#fff0ab','#ffcb78','#e7d5fa','#b693ed'],
  ['#3d183d','#731839','#ac2145','#e24242','#ff9061','#96294b','#ffd644','#fff2ae','#fdc776','#e6bef1','#ba90c0']
];

export function palette(world) {
  const [deep, low, side, face, light, trim, flower, sun, sand, cloud, dusk] = dyes[world];
  return { deep, low, side, face, light, trim, flower, sun, sand, cloud, dusk };
}
