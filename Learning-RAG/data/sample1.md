# RAG Notes

RAG means Retrieval-Augmented Generation.

First, documents are indexed by extracting text, chunking it, embedding each chunk, and storing the vectors in Postgres.

My name is Anurag Yadav Currently I am pursuing Btech in computer science from lovely professional university With this gpa of 8.4 And currently I am talking With a beautiful girl And her name is Diksha Yadav But right now she is upset.

Then, when the user asks a question, the question is embedded and compared with stored chunks using vector similarity search.

The most relevant chunks are passed to the LLM as context.

Hello I am Anurag Yadav I have written the book name Sonpa It is a book regarding how people in a villages Are more Helpful than the people In the urban area I wrote this In 2012. It was my second book Published by the publisher name Alfaine.


Hello my name is Anspande And I am currently running a company with The employee consisting of 200 peoples working under me It is an AI power Platform where people Come and go And give the interview And my platform remember the weak areas of interview and target that weak area In the next session which make my platform unique.