import giphy from './giphy.gif';

// this is what will appear when the file is loading 

const Loader = () => {
    return (
        <div className="loader">
            <img src={giphy} alt="Loading" />
            <h1>Welcome to the UB Air Quality Buddy!</h1>
        </div>
    )
}

export default Loader