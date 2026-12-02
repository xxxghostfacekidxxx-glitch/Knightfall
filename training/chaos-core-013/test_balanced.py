import unittest,torch
from torch.nn import functional as F
from train_balanced import balanced_loss
class BalancedTests(unittest.TestCase):
    def setUp(self):
        torch.manual_seed(7);self.z=torch.randn(2,5,260,requires_grad=True);self.x=torch.tensor([[257,1,258,3,256],[257,2,258,4,5]]);self.y=torch.tensor([[-100,-100,3,259,-100],[-100,-100,4,5,259]])
    def test_equal_example_weight(self):
        expected=torch.stack([F.cross_entropy(self.z[i],self.y[i],ignore_index=-100) for i in range(2)]).mean()
        torch.testing.assert_close(balanced_loss(self.z,self.x,self.y,0),expected)
    def test_padding_invariant(self):
        z=torch.cat([self.z,torch.randn(2,2,260)],1);x=F.pad(self.x,(0,2),value=256);y=F.pad(self.y,(0,2),value=-100)
        torch.testing.assert_close(balanced_loss(z,x,y),balanced_loss(self.z,self.x,self.y))
    def test_prefix_objective(self):
        t=torch.tensor([[1,258,-100,-100,-100],[2,258,-100,-100,-100]])
        expected=balanced_loss(self.z,self.x,self.y,0)+.15*F.cross_entropy(self.z.transpose(1,2),t,ignore_index=-100)
        torch.testing.assert_close(balanced_loss(self.z,self.x,self.y),expected)
    def test_gradient(self):
        balanced_loss(self.z,self.x,self.y).backward();self.assertTrue(torch.isfinite(self.z.grad).all());self.assertEqual(self.z.grad[0,4].abs().sum().item(),0)
    def test_empty_rejected(self):
        y=self.y.clone();y[0].fill_(-100)
        with self.assertRaises(ValueError):balanced_loss(self.z,self.x,y)
if __name__=='__main__':unittest.main()
