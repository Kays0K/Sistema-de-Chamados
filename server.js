import Fastify from "fastify";
import { Pool } from "pg";
import cors from "@fastify/cors"

const sql = new Pool({
    user: "postgres",
    password: "1234",
    host: "localhost",
    port: 5432,
    database: "sistema_chamados"
})

const server = Fastify();

server.register(cors, {
    origins: '*'
})

server.get('/usuarios', async () => {
    const result = await sql.query('SELECT * FROM usuario');
    return result.rows;
});

server.post('/usuarios', async (request, reply) => {
    const { nome, senha, email } = request.body;
    const resultado = await sql.query('INSERT INTO usuario (nome, senha, email) VALUES ($1, $2, $3)',[nome, senha, email]);
    reply.status(201).send({mensagem: "Usuário criado com sucesso!"});
});

server.post('/login', async (request, reply) => {
    const { email, senha } = request.body;
    const result = await sql.query('SELECT * FROM usuario WHERE email = $1 AND senha = $2', [email, senha]);

    if (result.rows.length === 0) {
        return reply.status(401).send({ mensagem: "Credenciais inválidas!" });
    }
    reply.status(200).send({ mensagem: "Login realizado com sucesso!" });
});

server.get('/chamados', async (request, reply) => {
    const { id_usuario } = request.query;

    let query = 'SELECT * FROM chamado';
    let params = [];

    if (id_usuario) {
        query += ' WHERE id_usuario = $1';
        params.push(id_usuario);
    }

    const result = await sql.query(query, params);
    reply.status(200).send(result.rows);
});

server.get('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    const result = await sql.query('SELECT * FROM chamado WHERE id = $1', [id]);

    if (result.rows.length === 0) {
        reply.status(404).send({ mensagem: "Chamado não encontrado!" });
    }
    reply.status(200).send(result.rows);
});

server.post('/chamados', async (request, reply) => {
    const { nome_chamado, usuario_id } = request.body;
    
    if (!nome_chamado || !usuario_id) {
        return reply.status(400).send({ error: "nome_chamado e usuario_id são obrigatórios!"})
    }

    await sql.query('INSERT INTO chamado (nome_chamado, usuario_id) VALUES ($1, $2)',[nome_chamado, usuario_id]);
    reply.status(201).send({mensagem: "Chamado criado com sucesso!"});
});

server.put('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    const { nome_chamado, usuario_id } = request.body;

    const result = await sql.query('UPDATE chamado SET nome_chamado = $1, usuario_id = $2 WHERE id = $3', [nome_chamado, usuario_id, id]);
    reply.status(200).send({mensagem: "Chamado atualizado com sucesso!"});

if (result.rows.length === 0) {
    reply.status(404).send({ mensagem: "Chamado não encontrado!" });
}
});


server.delete('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    await sql.query('DELETE FROM chamado WHERE id = $1', [id]);
    reply.status(204).send({ mensagem: "Chamado deletado com sucesso!" });
});

server.put('/usuarios/:id', async (request, reply) => {
    const body = request.body;
    const id = request.params.id;
    
    if (!body.nome || !body.senha || !body.email) {
        return reply.status(400).send({ error: "nome, senha, email é obrigatório!"})
    }else if (!id) {
        return reply.status(400).send({ error: "ID é obrigatório!" })
    }

    const existeUsuario = await sql.query('SELECT * FROM usuario WHERE id = $1', [id]);

    if (existeUsuario.rows.length === 0) {
        return reply.status(400).send({ error: 'Usuário com o id: ${id} não existe!' });
    }

    const resultado = await sql.query('UPDATE usuario SET nome = $1, senha = $2, email = $3 WHERE id = $4',[body.nome, body.senha, body.email, id])
    reply.status(201).send({mensagem: "Usuário alterado com sucesso!"});
});

server.delete('/usuarios/:id', async (request, reply) => {
    const id = request.params.id;
    const resultado = await sql.query('DELETE FROM usuario WHERE id = $1', [id]);
    reply.status(204).send({ mensagem: "Usuário deletado com sucesso!" });
});

server.listen({ 
    port:3000
});