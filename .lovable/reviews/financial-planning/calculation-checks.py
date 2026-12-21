"""Reproduce the fictional Topic 1 worksheet and chart data; no returns assumed."""
from decimal import Decimal as D
import unittest

def capacity(income,regular,annual):return D(income)-D(regular)-D(annual)/12

def bill_balances(monthly,bills,opening=0):
    balance=opening;rows=[]
    for month in range(1,13):
        balance+=monthly-bills.get(month,0);rows.append(balance)
    return rows
class TopicOne(unittest.TestCase):
    def test_assets(self):self.assertEqual(sum([80,8,4,5,2]),99)
    def test_net_worth(self):self.assertEqual(99-32,67)
    def test_earmarks(self):self.assertEqual(500000-300000-100000,100000)
    def test_repair(self):self.assertEqual(100000-80000,20000)
    def test_market_stress(self):self.assertEqual(D(4)*D('.8'),D('3.2'));self.assertEqual(D(67)-D('.8'),D('66.2'))
    def test_practice_balance(self):self.assertEqual(60-18,42);self.assertEqual(D(4)-D('2.5')-D('.8')-D('.5'),D('.2'))
    def test_regular_outgo(self):self.assertEqual(52000+18000+15000,85000)
    def test_capacity(self):self.assertEqual(capacity(120000,85000,180000),20000)
    def test_capacity_ratio(self):self.assertEqual((D(20000)/120000*100).quantize(D('.01')),D('16.67'))
    def test_bill_chart(self):self.assertEqual(bill_balances(15000,{4:60000,12:120000}),[15000,30000,45000,0,15000,30000,45000,60000,75000,90000,105000,0])
    def test_early_bill(self):self.assertEqual(bill_balances(15000,{2:60000,12:120000})[1],-30000)
    def test_opening_gap_solution(self):self.assertGreaterEqual(min(bill_balances(15000,{2:60000,12:120000},30000)),0)
    def test_adverse_income(self):self.assertEqual(D(120000)*D('.8'),96000);self.assertEqual(capacity(96000,85000,180000),-4000)
    def test_spending_cut(self):self.assertEqual(capacity(96000,85000-9000,180000),5000)
    def test_variable_receipts(self):self.assertEqual(sum([90000,150000,60000])/3,100000);self.assertEqual(sum([90000,150000,60000])-90000*3,30000)
    def test_variable_balances(self):
        balance=0;rows=[]
        for income in [90000,150000,60000]:balance+=income-90000;rows.append(balance)
        self.assertEqual(rows,[0,60000,30000])
    def test_practice_cash_flow(self):self.assertEqual(capacity(80000,55000,120000),15000);self.assertEqual(capacity(72000,55000,120000),7000)
    def test_practice_early_bill(self):self.assertEqual(50000-10000*3,20000)
    def test_competing_goals(self):self.assertEqual((120000+120000+96000)/12,28000);self.assertEqual((28000-20000)*12,96000)
    def test_deferred_goal(self):self.assertEqual(96000/24,4000)
    def test_initial_cash_alternatives(self):self.assertEqual(100000-96000,4000);self.assertEqual(96000-20000,76000)
    def test_interruption(self):self.assertEqual(90000-75000,15000);self.assertEqual((75000-60000)*3,45000);self.assertEqual(45000-30000,15000)
    def test_priority_practice(self):self.assertEqual((9000+6000-12000)*12,36000);self.assertEqual(36000-24000,12000)
    def test_second_priority_practice(self):self.assertEqual(70000-62000-10000,-2000)
if __name__=='__main__':unittest.main()
