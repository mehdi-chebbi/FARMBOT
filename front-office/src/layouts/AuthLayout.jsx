import logo from '../assets/whiteFarmBot.png';
import asa1 from '../assets/ASA1.png';
import en from '../assets/au-logo-white-color-en.png';
import gmespng from '../assets/GMESPNG.png';
import union from '../assets/LOGOUNIONEUROPEENE blanc.png';
import oss from '../assets/ossLogo.png';

export default function AuthLayout({ children }) {
  return (
    <div className="flex h-screen gap-x-6">
      <div
        className="hidden md:flex w-2/5 flex-col justify-between rounded-3xl m-3 px-10"
        style={{ backgroundColor: 'rgb(0, 176, 80)' }}
      >
        {/* Main Logo */}
        <div className="flex w-full justify-center mt-14">
          <img src={logo} alt="oss-logo" className="w-3/4 object-contain" />
        </div>

        <div className="flex flex-col items-center gap-6 mb-4">
          <div className='flex gap-10'>
            <div>
              <img src={oss} alt="sponsor-union" className="md:h-7 h-2 object-contain" />
            </div>
            <div className="flex flex-wrap justify-center items-center gap-4 mb-4">
              <img src={gmespng} alt="sponsor-gmes" className="sm:h-7 h-2 object-contain" />
              <img src={en} alt="sponsor-en" className="md:h-7 h-2 object-contain" />
              <img src={asa1} alt="sponsor-asa1" className="md:h-7 h-2  object-contain" />
              <img src={union} alt="sponsor-union" className="md:h-7 h-2 object-contain" />
            </div>
          </div>

          {/* All rights reserved text */}
          <span className="text-white text-xs mt-2">© 2025 All rights reserved</span>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex w-full md:w-1/2 py-6 mx-14">
        {/* Make this a scrollable container */}
        <div className="w-full max-w-xl flex flex-col h-full">{children}</div>
      </div>
    </div>
  );
}
