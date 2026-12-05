import animeImage from '../assets/anime.webp';
import geographyImage from '../assets/geography.webp';
import politicsImage from '../assets/politics.webp';
import historyImage from '../assets/history.webp';
import csImage from '../assets/cs.webp';
import mathImage from '../assets/math.webp';
import filmImage from '../assets/film.webp';
import sportImage from '../assets/sport.webp';
import gkImage from '../assets/gk.webp';

function QuestCategory(props) {
  return(
    <div className="quest-card-container">
        <div 
        id="31"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={animeImage} alt="Anime & Manga" width={729} height={410} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Anime & Manga</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="24"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={politicsImage} alt="Politics" width={800} height={600} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Politics</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="18"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={csImage} alt="Computer Science" width={740} height={740} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Computer Science</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="23"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={historyImage} alt="History" width={271} height={186} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">History</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="21"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={sportImage} alt="Sports" width={740} height={740} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Sports</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="9"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={gkImage} alt="General Knowledge" width={750} height={350} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">General Knowledge</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="11"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={filmImage} alt="Film" width={613} height={350} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Film</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="19"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={mathImage} alt="Mathematics" width={800} height={533} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Mathematics</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
        <div 
        id="22"
        onClick={(e) => props.onSelect(e.currentTarget.id)} 
        className="quest-card">
          <img src={geographyImage} alt="Geography" width={267} height={189} loading="lazy" />
          <div className="quest-card-content">
            <div className="quest-card-name">Geography</div>
            <div className="quest-card-details">Lorem ipsum dolor sit amet, consectetur adipisicing.</div>
          </div>
        </div>
    </div>
  )
}

export default QuestCategory
