import { Link } from '@tanstack/react-router';
import CardBox from 'src/components/shared/CardBox';
import { Button } from 'src/components/ui/button';
import FullLogo from 'src/layouts/full/shared/logo/FullLogo';
import AuthForgotPassword from '../authforms/AuthForgotPassword';

const ForgotPassword = () => {
  return (
    <div className="relative overflow-hidden h-screen bg-lightprimary dark:bg-darkprimary">
      <div className="flex h-full justify-center items-center px-4">
        <CardBox className="md:w-[450px] w-full border-none">
          <div className="mx-auto mb-6">
            <FullLogo />
          </div>
          <p className="text-darklink text-sm text-center my-4">
            Please enter the email address associated with your account and We will email you a link
            to reset your password.
          </p>
          <AuthForgotPassword />
          <Button variant={'lightprimary'} className="w-full mt-3">
            <Link to={'/'}>Back to Login</Link>
          </Button>
        </CardBox>
      </div>
    </div>
  );
};

export default ForgotPassword;
