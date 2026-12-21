"""Independent checks for fictional Basic Topics 2–5; not product projections."""
from decimal import Decimal as D
import unittest,math

def emi(principal,annual,months):
 r=annual/12
 return principal*r/(1-(1+r)**(-months))
def contribution(target,annual,months):
 r=(1+annual)**(1/12)-1
 return target/(((1+r)**months-1)/r) if r else target/months
class BasicExamples(unittest.TestCase):
 def test_reserve_scenarios(self):self.assertEqual([67000*m for m in [3,6,9]],[201000,402000,603000])
 def test_reserve_gap(self):self.assertEqual(402000-300000,102000);self.assertEqual(math.ceil(102000/8000),13)
 def test_reserve_shock(self):self.assertEqual(67000*3+40000,241000);self.assertEqual(300000-241000,59000)
 def test_reserve_practice(self):self.assertEqual(45000*4+20000-140000,60000)
 def test_protection_bridge(self):self.assertEqual(3200000+30000*120+800000-1000000-3000000,3600000)
 def test_health_split(self):self.assertEqual((180000-20000)*.9,144000);self.assertEqual(200000-144000,56000)
 def test_health_practice(self):self.assertEqual((100000-10000)*.8,72000)
 def test_emi(self):self.assertEqual(round(emi(1000000,.08,120),2),12132.76);self.assertEqual(round(emi(1000000,.08,120)-1000000*.08/12,2),5466.09)
 def test_rate_stress(self):self.assertEqual(round(emi(1000000,.10,120),2),13215.07);self.assertEqual(round(emi(1000000,.10,120)-emi(1000000,.08,120),2),1082.31)
 def test_debt_practice(self):self.assertEqual(80000-45000-12000-8000-10000,5000);self.assertEqual(72000-45000-12000-8000-10000,-3000)
 def test_dated_goals(self):self.assertEqual(120000/12+60000/6+96000/24,24000)
 def test_cash_assigned(self):self.assertEqual(120000/12+30000/6+96000/24,19000)
 def test_goal_practice(self):self.assertEqual((90000-18000)/9,8000);self.assertEqual((90000-18000)/6,12000)
 def test_future_costs(self):self.assertEqual([round(500000*(1+i)**5,2) for i in [.04,.06,.08]],[608326.45,669112.79,734664.04])
 def test_staged_cost(self):self.assertEqual(round(200000*1.06**3+200000*1.06**4,2),490698.59)
 def test_real_return(self):self.assertEqual(round((1.08/1.06-1)*100,2),1.89);self.assertEqual(round((1.07/1.05-1)*100,2),1.90)
 def test_inflation_practice(self):self.assertEqual(round(100000*1.05**2,2),110250)
 def test_contribution(self):self.assertEqual(round(contribution(600000,.06,60),2),8634.86)
 def test_contribution_no_growth(self):self.assertEqual(D('8634.86')*60,D('518091.60'));self.assertEqual(D(600000)-D('8634.86')*60,D('81908.40'))
 def test_missed_contributions(self):self.assertEqual(600000-10000*54,60000);self.assertEqual(60000/12,5000)
 def test_contribution_practice(self):self.assertEqual((240000-48000)/24,8000);self.assertEqual(100000-7000*12,16000)
 def test_loss_capacity(self):self.assertEqual(1000000*.2,200000);self.assertEqual(500000*.7,350000)
 def test_allocation_stress(self):self.assertEqual(400000*.7+600000*.95,850000)
 def test_allocation_practice(self):self.assertEqual(300000*.8+200000,440000);self.assertEqual(300000*.8+200000*.95,430000)
 def test_overlap(self):self.assertEqual(50000*.3+50000*.4,35000);self.assertEqual(120000*.25+80000*.1,38000)
 def test_fee_convention(self):self.assertEqual(round(100000*(1.08*.99)**10,2),195249.31);self.assertEqual(round(100000*(1.08*.98)**10,2),176399.89);self.assertEqual(round(100000*((1.08*.99)**10-(1.08*.98)**10),2),18849.42)
 def test_fee_first_year(self):self.assertEqual(108000*.99,106920)
 def test_integrated_package(self):self.assertEqual(8000+6000+4000+2000,20000);self.assertEqual(sum([96000,72000,48000,24000]),240000)
 def test_reserve_after_year(self):self.assertEqual(300000+8000*12,396000);self.assertEqual(402000-396000,6000)
 def test_premium(self):self.assertEqual(12000/12,1000);self.assertEqual(20000-1000,19000)
 def test_delayed_action(self):self.assertEqual(6000*2/10,1200);self.assertEqual(5000*3/10,1500)
 def test_final_income_stress(self):self.assertEqual(96000-100000,-4000);self.assertEqual(96000-91000,5000)
 def test_final_bill_stress(self):self.assertEqual(120000-100000-12000,8000);self.assertEqual(96000-100000-12000,-16000);self.assertEqual(96000-91000-12000,-7000)
 def test_final_reserve_draw(self):self.assertEqual(300000-12000,288000);self.assertEqual(math.ceil(12000/8000),2)
 def test_final_course_gap(self):self.assertEqual(120000-6000*12,48000)
if __name__=='__main__':unittest.main()
