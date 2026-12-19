from decimal import Decimal as D
checks=[
 ('Part 1 equity gain',D(250000)-D(200000),D(50000)),
 ('Part 1 equity tax with cess',D(50000)*D('.20')*D('1.04'),D(10400)),
 ('Part 1 business base',D(50000)-D(8000),D(42000)),
 ('Part 1 hypothetical business tax',D(42000)*D('.30')*D('1.04'),D(13104)),
 ('Part 2 gross signed differences',D(12000)-D(8000)+D(5000),D(9000)),
 ('Part 2 absolute differences',abs(D(12000))+abs(D(-8000))+abs(D(5000)),D(25000)),
 ('Part 2 net',D(9000)-D(3000),D(6000)),
 ('Part 2 loss with costs',D(-40000)-D(5000),D(-45000)),
 ('Part 2 separate speculation adjustment',D(45000)-D(20000),D(25000)),
 ('Part 3 closed gross',D(6000)-D(4000),D(2000)),
 ('Part 3 closed net',D(2000)-D(800),D(1200)),
 ('Part 3 cash reconciliation',D(80000)+D(6000)-D(4000)-D(800),D(81200)),
 ('Part 3 two closed trades net',D(18000)-D(11000)-D(2000),D(5000)),
 ('Part 3 absolute differences',abs(D(18000))+abs(D(-11000)),D(29000)),
 ('Part 3 current STT',D(1000000)*D('.0005'),D(500)),
 ('Part 3 earlier STT',D(1000000)*D('.0002'),D(200)),
 ('Part 3 STT difference',D(500)-D(200),D(300))]
for name,actual,expected in checks:
 assert actual==expected,(name,actual,expected)
print(f'{len(checks)} exact arithmetic checks passed; hypothetical cases are not full returns')
