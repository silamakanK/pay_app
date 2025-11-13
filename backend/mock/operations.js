const operations = [
    {
    "id": "1",
    "transactionId": "1",
    "type": "capture",
    "amount": 5000,
    "status": "success"
    },
    {
    "id": "2",
    "transactionId": "2",
    "type": "refund",
    "amount": 2000,
    "status": "success"
    },
    {
    "id": "3",
    "transactionId": "1",
    "type": "refund",
    "amount": 3000,
    "status": "success"
    }
];

module.exports = operations;