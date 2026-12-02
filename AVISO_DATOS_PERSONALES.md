# Aviso sobre datos personales · sitio cifrado

Este sitio publica únicamente información cifrada. Los documentos, tablas y páginas de los procedimientos que promueve el titular, Genaro Carrasco Ozuna, se guardan cifrados con AES-256-GCM (carpeta `c/`) y sólo se descifran en el navegador de quien tiene un pase individual.

Sin cifrar se publican únicamente:

- la página de acceso (`boveda.html`) y el componente que descifra en el navegador (`sw.js`);
- la página para solicitar un pase sobre un documento determinado (`solicitar.html`);
- las ranuras de los pases, a su vez cifradas (`boveda.json`);
- las huellas SHA-256 de los archivos publicados (`SHA256SUMS.txt`), esta nota, la licencia y un reloj de adorno.

Cada pase es personal e intransferible y da acceso sólo a la documentación que corresponde a su titular. Antes de abrir documentación de un juicio, la persona acepta un aviso de privacidad específico que limita su uso a los fines de ese juicio. La apertura queda asentada en la bitácora de la sesión, de la que puede descargarse un acuse.

Los pases se solicitan desde `solicitar.html`, indicando el documento, el nombre, el cargo, el órgano o la parte que se representa, el expediente y el motivo.
