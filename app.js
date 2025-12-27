const express = require('express')
const app = express()
const sqlite3 = require('sqlite3')
const {open} = require('sqlite')
const path = require('path')
const dbpath = path.join(__dirname, 'moviesData.db')
app.use(express.json())

// Sqlite initialization
let db = null
const initialization = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server started')
    })
  } catch (e) {
    console.log(`error ${e}`)
  }
}
initialization()

// GET movieNames request API
app.get('/movies/', async (request, response) => {
  const getAllMoviesQuery = `
    
    SELECT 
        movie_name AS  movieName
    FROM
        movie
    ORDER BY 
        movie_id    
    
    `
  const dbResult = await db.all(getAllMoviesQuery)
  response.send(dbResult)
})

//POST movie API

app.post('/movies/', async (request, response) => {
  const movieDetails = request.body
  const {directorId, movieName, leadActor} = movieDetails

  const postMovieQuery = `
  
    INSERT INTO 
            movie(director_id,movie_name,lead_actor)
    VALUES
            ('${directorId}',
            '${movieName}',
            '${leadActor}');      
  `
  const queryResult = await db.run(postMovieQuery)
  response.send('Movie Successfully Added')
})

//GET Single movie API
app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params

  const getSingleMovieQuery = `
    SELECT
      movie_id AS movieId,
      movie_name AS movieName,
      director_id AS directorId,
      lead_actor AS leadActor
    FROM movie
    WHERE movie_id = ${movieId};
  `

  const movie = await db.get(getSingleMovieQuery)
  response.send(movie)
})

//PUT API
app.put('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const {directorId, movieName, leadActor} = request.body

  const updateMovieQuery = `
    UPDATE movie
    SET
      director_id = ?,
      movie_name = ?,
      lead_actor = ?
    WHERE movie_id = ?;
  `

  await db.run(updateMovieQuery, directorId, movieName, leadActor, movieId)

  response.send('Movie Details Updated')
})

//DELETE API
app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params

  const deleteMovieQuery = `
    DELETE FROM movie
    WHERE movie_id = ?;
  `

  await db.run(deleteMovieQuery, movieId)

  response.send('Movie Removed')
})

// GET alldirector request API
app.get('/directors/', async (request, response) => {
  const getAllDirectorQuery = `
    
    SELECT 
        director_id AS  directorId,
        director_name AS directorName
    FROM
        director
    ORDER BY 
        director_id    
    
    `
  const dbResult = await db.all(getAllDirectorQuery)
  response.send(dbResult)
})

// GET  single director request API
app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params

  const getAllMoviesOfDirectorQuery = `
    SELECT
      movie_name AS movieName
    FROM movie
    WHERE director_id = ?;
  `

  const movies = await db.all(getAllMoviesOfDirectorQuery, directorId)
  response.send(movies)
})

module.exports = app
