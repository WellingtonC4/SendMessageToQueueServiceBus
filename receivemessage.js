require("dotenv").config();
const { ServiceBusClient } = require("@azure/service-bus");

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME;

async function receiveMessages() {
  const sbClient = new ServiceBusClient(connectionString);
  const receiver = sbClient.createReceiver(queueName);

  try {
    const messages = await receiver.receiveMessages(1, { maxWaitTimeInMs: 5000 });

    if (messages.length === 0) {
      console.log("Nenhuma mensagem disponível na fila.");
    } else {
      for (const message of messages) {
        console.log("Mensagem recebida:");
        console.log("Body:", message.body);
        console.log("Subject:", message.subject);
        console.log("Application Properties:", message.applicationProperties);

        await receiver.completeMessage(message);
      }
    }
  } catch (err) {
    console.error("Erro ao receber mensagem:", err);
  } finally {
    await receiver.close();
    await sbClient.close();
  }
}

receiveMessages();