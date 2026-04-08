const dns = require('dns');

const domain = '_mongodb._tcp.cluster0.o2eykc3.mongodb.net';

console.log(`Resolving SRV for ${domain}...`);

dns.resolveSrv(domain, (err, addresses) => {
    if (err) {
        console.error('DNS Resolution Failed:', err);
    } else {
        console.log('DNS Resolution Successful:', addresses);
    }
});
