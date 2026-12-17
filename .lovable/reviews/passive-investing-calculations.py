"""Reproduce fictional teaching arithmetic, not investment forecasts."""
from math import isclose,sqrt
from statistics import stdev
assert [v/400*100 for v in [200,100,60,40]] == [50,25,15,10]
assert isclose((100.4/100-1)*100,.4)
assert isclose((100.4-99.8)/100.1*100,.5994005994005994)
assert 3000//203 == 14 and 3000-14*203 == 158
assert round(100000*1.078**20)==449133
assert round(100000*1.072**20)==401694
assert round(100000*1.08**20)==466096
assert round(100000*(1.078**20-1.072**20))==47439
assert isclose(stdev([-.3,.1,-.1])*sqrt(12),.6928203230275509)
for x,y,e in zip([40,30,20,10],[20,20,15,45],[32,26,18,24]): assert isclose(.6*x+.4*y,e)
assert isclose((1.05*.92-1)*100,-3.4)
assert isclose((1.05*1.08-1)*100,13.4)
assert isclose(.6*-.3,-.18)
assert isclose(.6*-.3+.4*-.05,-.20)
assert isclose(720000-.6*1120000,48000)
assert isclose(720000/.6-1120000,80000)
assert isclose(720000/1140000*100,63.1578947368421)
assert isclose(800000-.6*1200000,80000)
assert isclose(800000/.6-1200000,133333.3333333333)
print('All fictional course calculations passed')

assert isclose((20*100.4+40*100.6+40*101)/100,100.72)
assert 20*100.4+40*100.6+40*101==10072
assert isclose((108/101-1)*100,6.930693069306931)
assert 2000/400==5
