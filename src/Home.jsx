import Nav from "./components/Nav";
import Header from "./components/Header";
import Stats from "./components/Stats";
import QuizHistoryTable from "./components/QuizHistoryTable";

const Home = () => {
  return (
    <>
      <Nav />
      <main className="home-content">
        <Header />
        <Stats />
        <QuizHistoryTable />
      </main>
    </>
  );
};

export default Home;
