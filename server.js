const express = require('express')
const pool = require('./db')
const port = 1337

const app = express()
app.use(express.json())


app.get('/get', async (req, res) => {
    try {
        const data = await pool.query('SELECT * FROM books')
        res.status(200).send(data.rows)
    } catch (error) {
        console.log(err)
      res.sendStatus(200)  
    }
  
})
app.get('/get/:id' , async (req , res)=> {
    const {id}=req.params
    try {
        const result = await pool.query(`SELECT * FROM books WHERE id=$1`, [id])
          if(result.rows.length === 0){
            return res.status(400).json({error: err.message})
        }
        res.status(200).json(result.rows[0])
    } catch (error) {
         console.log({error: err.message})
        res.status(500).json({message: 'BOOK NOT FOUND'})
    }
})

app.post('/post' , async (req ,  res) => { 
    try {
     const { title , author ,category , year, available } = req.body
    const result =  await pool.query(
            `INSERT INTO books
            ( title , author ,category , year, available)
            VALUES ($1, $2, $3, $4, $5)`,
            [ title , author ,category , year, available]
        )
    res.status(200).send({
        message: `YOUR KEYS WERE $(title),$(author),$(category),$(year),$(available),`
    })
    
} catch (error) {
    console.log(error)
    res.status(500).json({error:"oups! something went wrong!"})
}

})

app.delete("/delete/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            "DELETE FROM books WHERE  id = $1 RETURNING *",
            [id]
        );
        if (result.rowCount === 0) {
            return res.status(400).json({ message: "book not found" })
        }
        res.json({
            message: "book is deleted succesfully",
            livres: result.rows[0]
        })

    } catch (err) {
        res.status(500).json({ error: err.message })

    }
})
app.put("/put/:id", async (req, res) => {
    const { id } = req.params;
        const {
        title,
        author,
        category,
        year,
        available,
    } = req.body;

    try{
        const result = await pool.query(`
            UPDATE books
            SET  title = $1,
                author = $2,
                category = $3,
                year = $4,
                available = $5
            WHERE id = $6
              RETURNING *`,
               [ title, author, category, year,  available, id]
            );
            res.status(201).json({message: 'is updates'});
    }catch (err) {
        console.log({error: err.message})
    }
})






app.listen(port, () => console.log(`Server has started on port : ${port}`))