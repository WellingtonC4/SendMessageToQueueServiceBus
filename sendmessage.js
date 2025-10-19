require("dotenv").config();
const { ServiceBusClient } = require("@azure/service-bus");

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME;

async function sendMessage() {
  const sbClient = new ServiceBusClient(connectionString);
  const sender = sbClient.createSender(queueName);

  try {
    const message = {
      body: "Olá, esta é uma mensagem de teste.",
      subject: "POC Azure Service Bus",
      applicationProperties: {
        origem: "NodeJS",
        tipo: "Teste"
      }
    };

    await sender.sendMessages(message);
    console.log("Mensagem enviada.");
  } catch (err) {
    console.error("Erro ao enviar mensagem:", err);
  } finally {
    await sender.close();
    await sbClient.close();
  }
}

sendMessage();