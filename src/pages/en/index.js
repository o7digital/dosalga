import ChristmasHero from '../../components/home-uomo/ChristmasHero';
import ShopPage from '../shop';

export { listingProps as getServerSideProps } from '@/src/lib/storeServer';

export default function Home(props) {
  return (
    <>
      <ChristmasHero lang="en" />
      <ShopPage home {...props} />
    </>
  );
}
